export const login = (username, password) => {
  const users = {
    'superadmin': { role: 'superadmin', password: 'password' },
    'admin': { role: 'admin', password: 'password' },
    'viewer': { role: 'viewer', password: 'password' }
  };

  const user = users[username.toLowerCase()];
  if (user && user.password === password) {
    const session = { username, role: user.role };
    sessionStorage.setItem('poc_session', JSON.stringify(session));
    return session;
  }
  return null;
};

export const logout = () => {
  sessionStorage.removeItem('poc_session');
};

export const getSession = () => {
  const session = sessionStorage.getItem('poc_session');
  return session ? JSON.parse(session) : null;
};
