
from sqlalchemy.engine import make_url

from app.core.config import settings


def get_checkpoint_db_uri() -> str:
    url = make_url(settings.DATABASE_URL)

    # Psycopg uses the standard PostgreSQL driver.
    url = url.set(drivername="postgresql")

    # Convert asyncpg's SSL query parameter if present.
    query = dict(url.query)

    if query.get("ssl") == "require":
        query["sslmode"] = query.pop("ssl")

    url = url.set(query=query)

    return url.render_as_string(hide_password=False)
