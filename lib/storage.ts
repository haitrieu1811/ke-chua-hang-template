const isClient = () => typeof window !== "undefined";

export const setAccessTokenToLS = (token: string) => {
  if (isClient()) {
    localStorage.setItem("accessToken", token);
  }
};

export const setRefreshTokenToLS = (token: string) => {
  if (isClient()) {
    localStorage.setItem("refreshToken", token);
  }
};

export const setAccessTokenExpiresAtToLS = (expiresAt: string) => {
  if (isClient()) {
    localStorage.setItem("accessTokenExpiresAt", expiresAt);
  }
};

export const setRefreshTokenExpiresAtToLS = (expiresAt: string) => {
  if (isClient()) {
    localStorage.setItem("refreshTokenExpiresAt", expiresAt);
  }
};

export const getAccessTokenFromLS = () => {
  if (isClient()) {
    return localStorage.getItem("accessToken");
  }
};

export const getRefreshTokenFromLS = () => {
  if (isClient()) {
    return localStorage.getItem("refreshToken");
  }
};

export const getAccessTokenExpiresAtFromLS = () => {
  if (isClient()) {
    return localStorage.getItem("accessTokenExpiresAt");
  }
};

export const getRefreshTokenExpiresAtFromLS = () => {
  if (isClient()) {
    return localStorage.getItem("refreshTokenExpiresAt");
  }
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const setAccountToLS = (account: any) => {
  if (isClient()) {
    localStorage.setItem("account", JSON.stringify(account));
  }
};

export const getAccountFromLS = () => {
  if (isClient()) {
    const account = localStorage.getItem("account");
    return account ? JSON.parse(account) : null;
  }
};

export const clearAuthLS = () => {
  if (isClient()) {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("accessTokenExpiresAt");
    localStorage.removeItem("refreshTokenExpiresAt");
    localStorage.removeItem("account");
  }
};
