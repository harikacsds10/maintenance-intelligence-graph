"""Prophet time-series forecasting for maintenance volume."""

from __future__ import annotations

import pandas as pd
from prophet import Prophet

from app.config import FORECAST_HORIZON_MONTHS


def monthly_volume(df: pd.DataFrame) -> pd.DataFrame:
    monthly = (
        df.set_index("created_at")
        .resample("MS")
        .agg(volume=("work_order_id", "count"), total_cost=("cost", "sum"))
        .reset_index()
    )
    monthly.rename(columns={"created_at": "ds"}, inplace=True)
    return monthly


def forecast_volume(df: pd.DataFrame) -> list[dict]:
    monthly = monthly_volume(df)
    if len(monthly) < 12:
        return []

    train = monthly[["ds", "volume"]].rename(columns={"volume": "y"})
    model = Prophet(
        yearly_seasonality=True,
        weekly_seasonality=False,
        daily_seasonality=False,
        changepoint_prior_scale=0.08,
    )
    model.fit(train)

    future = model.make_future_dataframe(periods=FORECAST_HORIZON_MONTHS, freq="MS")
    forecast = model.predict(future)

    hist = forecast[forecast["ds"] <= monthly["ds"].max()]
    fut = forecast[forecast["ds"] > monthly["ds"].max()]

    history = [
        {"date": r.ds.strftime("%Y-%m"), "volume": int(max(0, r.yhat)), "actual": True}
        for r in hist.tail(18).itertuples()
    ]
    predictions = [
        {
            "date": r.ds.strftime("%Y-%m"),
            "volume": int(max(0, r.yhat)),
            "lower": int(max(0, r.yhat_lower)),
            "upper": int(max(0, r.yhat_upper)),
            "actual": False,
        }
        for r in fut.itertuples()
    ]

    recent = monthly.tail(3)["volume"].mean()
    future_avg = fut["yhat"].mean()
    trend_pct = round((future_avg - recent) / max(recent, 1) * 100, 1)

    return {
        "history": history,
        "forecast": predictions,
        "trend_pct": trend_pct,
        "seasonal_peak_months": _peak_months(df),
    }


def forecast_by_issue(df: pd.DataFrame, issue: str) -> list[dict]:
    sub = df[df["issue_type"] == issue]
    if len(sub) < 50:
        return []
    monthly = (
        sub.set_index("created_at")
        .resample("MS")
        .size()
        .reset_index(name="y")
    )
    monthly.rename(columns={"created_at": "ds"}, inplace=True)
    if len(monthly) < 8:
        return []

    model = Prophet(yearly_seasonality=True, weekly_seasonality=False, daily_seasonality=False)
    model.fit(monthly)
    future = model.make_future_dataframe(periods=3, freq="MS")
    fc = model.predict(future)
    fut = fc[fc["ds"] > monthly["ds"].max()]
    return [{"date": r.ds.strftime("%Y-%m"), "volume": int(max(0, r.yhat))} for r in fut.itertuples()]


def _peak_months(df: pd.DataFrame) -> list[str]:
    month_names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    counts = df.groupby("month").size()
    top = counts.nlargest(3).index.tolist()
    return [month_names[m - 1] for m in top]
