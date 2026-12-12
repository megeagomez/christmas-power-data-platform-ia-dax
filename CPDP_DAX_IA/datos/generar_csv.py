"""Genera los CSV que complementan AdventureWorksDW2022 para la demo de la charla
"La IA y el DAX: de la fórmula a la comprensión" (Christmas Power Data Platform 2026).

El DW local NO se modifica: sólo se lee. Los CSV son "conocimiento de negocio" que el DW no trae
y que el modelo incorpora con consultas M:

  contactos_marketing.csv    Ciclo de vida lead -> contacto -> cliente (una fila por persona).
  reglas_producto.csv        Rol del producto (principal / complemento) y gama, para clasificar ventas
                             como cross-selling o up-selling.

Reproducible (semilla 42). Uso: python generar_csv.py [servidor] [base_de_datos]
"""
import sys
from pathlib import Path

import numpy as np
import pandas as pd
import pyodbc
import warnings

warnings.filterwarnings('ignore', category=UserWarning)

SERVER = sys.argv[1] if len(sys.argv) > 1 else "localhost"
DATABASE = sys.argv[2] if len(sys.argv) > 2 else "AdventureWorksDW2022"
OUT = Path(__file__).resolve().parent
rng = np.random.default_rng(42)

cn = pyodbc.connect(
    f"DRIVER={{ODBC Driver 18 for SQL Server}};SERVER={SERVER};DATABASE={DATABASE};"
    "Trusted_Connection=yes;TrustServerCertificate=yes"
)

# ---------------------------------------------------------------- contactos_marketing.csv
clientes = pd.read_sql(
    "SELECT CustomerKey, CAST(DateFirstPurchase AS date) AS FechaCliente FROM dbo.DimCustomer", cn
)
prospectos = pd.read_sql("SELECT ProspectiveBuyerKey FROM dbo.ProspectiveBuyer", cn)

CANALES = ["Web orgánico", "Campaña de email", "Redes sociales", "Referido", "Evento"]
PESOS = [0.34, 0.24, 0.20, 0.14, 0.08]
SUELO = pd.Timestamp("2010-01-01")  # inicio del calendario del modelo

# Clientes: el 40 % compra directamente (lead = contacto = cliente el mismo día);
# el resto pasa por un embudo de 7 a 150 días.
n = len(clientes)
directo = rng.random(n) < 0.40
retraso = np.where(directo, 0, rng.integers(7, 151, n))
fc = pd.to_datetime(clientes["FechaCliente"])
lead = (fc - pd.to_timedelta(retraso, unit="D")).clip(lower=SUELO)
retraso_real = (fc - lead).dt.days.to_numpy()
al_contacto = np.where(retraso_real == 0, 0, np.maximum(1, (retraso_real * rng.uniform(0.2, 0.8, n)).astype(int)))
contacto = lead + pd.to_timedelta(al_contacto, unit="D")
df_c = pd.DataFrame({
    "TipoPersona": "Cliente",
    "CustomerKey": clientes["CustomerKey"],
    "ProspectoKey": pd.NA,
    "CanalOrigen": rng.choice(CANALES, n, p=PESOS),
    "FechaLead": lead.dt.date,
    "FechaContacto": contacto.dt.date,
    "FechaCliente": fc.dt.date,
    "EstadoActual": "Cliente",
})

# Prospectos (ProspectiveBuyer): nunca han comprado. El 55 % ha tenido un contacto comercial;
# de ésos, el 20 % se descarta.
m = len(prospectos)
dias = (pd.Timestamp("2014-06-30") - pd.Timestamp("2012-01-01")).days
lead_p = pd.Series(pd.Timestamp("2012-01-01") + pd.to_timedelta(rng.integers(0, dias + 1, m), unit="D"))
contactado = rng.random(m) < 0.55
contacto_p = lead_p + pd.to_timedelta(rng.integers(2, 41, m), unit="D")
descartado = contactado & (rng.random(m) < 0.20)
estado = np.where(descartado, "Descartado", np.where(contactado, "Contacto", "Lead"))
df_p = pd.DataFrame({
    "TipoPersona": "Prospecto",
    "CustomerKey": pd.NA,
    "ProspectoKey": prospectos["ProspectiveBuyerKey"],
    "CanalOrigen": rng.choice(CANALES, m, p=PESOS),
    "FechaLead": lead_p.dt.date,
    "FechaContacto": contacto_p.dt.date.where(contactado, None),
    "FechaCliente": None,
    "EstadoActual": estado,
})

contactos = pd.concat([df_c, df_p], ignore_index=True)
contactos.insert(0, "IdContacto", [f"P{i:05d}" for i in range(1, len(contactos) + 1)])
contactos["CustomerKey"] = contactos["CustomerKey"].astype("Int64")
contactos["ProspectoKey"] = contactos["ProspectoKey"].astype("Int64")
contactos.to_csv(OUT / "contactos_marketing.csv", index=False, encoding="utf-8")

# ---------------------------------------------------------------- reglas_producto.csv
prod = pd.read_sql(
    """
    SELECT p.ProductAlternateKey, p.ListPrice,
           c.EnglishProductCategoryName AS Categoria,
           s.EnglishProductSubcategoryName AS Subcategoria
    FROM dbo.DimProduct p
    JOIN dbo.DimProductSubcategory s ON s.ProductSubcategoryKey = p.ProductSubcategoryKey
    JOIN dbo.DimProductCategory c ON c.ProductCategoryKey = s.ProductCategoryKey
    WHERE p.EndDate IS NULL
    """,
    cn,
)
prod["RolProducto"] = np.where(prod["Categoria"] == "Bikes", "Principal", "Complemento")
# Gama: tercil del precio de lista dentro de su subcategoría (sólo para producto principal).
prod["GamaOrden"] = pd.NA
for (rol, sub), g in prod.groupby(["RolProducto", "Subcategoria"]):
    if rol == "Principal":
        prod.loc[g.index, "GamaOrden"] = pd.qcut(g["ListPrice"].rank(method="first"), 3, labels=[1, 2, 3]).astype(int)
prod["GamaOrden"] = prod["GamaOrden"].astype("Int64")
prod["Gama"] = prod["GamaOrden"].map({1: "Básica", 2: "Media", 3: "Alta"})
reglas = prod[["ProductAlternateKey", "RolProducto", "Gama", "GamaOrden"]].sort_values("ProductAlternateKey")
reglas.to_csv(OUT / "reglas_producto.csv", index=False, encoding="utf-8")

print(f"contactos_marketing.csv: {len(contactos):,} filas")
print(contactos["EstadoActual"].value_counts().to_string())
print(f"reglas_producto.csv: {len(reglas):,} filas")
print(reglas.groupby(["RolProducto", "Gama"], dropna=False).size().to_string())
