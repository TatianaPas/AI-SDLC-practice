import os
from dataclasses import dataclass

import jwt
from fastapi import Header, HTTPException, Request
from jwt import PyJWKClient


@dataclass(frozen=True)
class AuthenticatedUser:
    id: str
    name: str


def test_auth_enabled() -> bool:
    return os.getenv("ACCOUNTABLE_TEST_AUTH") == "1"


def require_api_auth(
    request: Request, authorization: str | None = Header(default=None)
) -> None:
    if request.url.path == "/api" or request.url.path.startswith("/api/"):
        require_auth(authorization)


def require_auth(authorization: str | None = Header(default=None)) -> AuthenticatedUser:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Authentication required")
    token = authorization[7:].strip()
    if test_auth_enabled():
        if token.startswith("test-token"):
            return AuthenticatedUser(
                id="test-user",
                name="Test User",
            )
        raise HTTPException(status_code=401, detail="Invalid access token")

    supabase_url = os.getenv("SUPABASE_URL")
    if not supabase_url:
        raise HTTPException(status_code=401, detail="Authentication is not configured")
    try:
        jwks_url = f"{supabase_url.rstrip('/')}/auth/v1/.well-known/jwks.json"
        signing_key = PyJWKClient(jwks_url).get_signing_key_from_jwt(token)
        claims = jwt.decode(
            token,
            signing_key.key,
            algorithms=["RS256", "ES256"],
            audience="authenticated",
            issuer=f"{supabase_url.rstrip('/')}/auth/v1",
        )
    except Exception as exc:
        raise HTTPException(status_code=401, detail="Invalid access token") from exc

    user_id = claims.get("sub")
    if not isinstance(user_id, str) or not user_id:
        raise HTTPException(status_code=401, detail="Invalid access token")
    email = claims.get("email")
    name = (
        claims.get("user_metadata", {}).get("name")
        if isinstance(claims.get("user_metadata"), dict)
        else None
    )
    display_name = name or email or "User"
    return AuthenticatedUser(id=user_id, name=str(display_name))
