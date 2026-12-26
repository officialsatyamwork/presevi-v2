(function () {
  const TOKEN_KEY = 'presevi_admin_token';

  function apiBase() {
    return '';
  }

  function getToken() {
    return localStorage.getItem(TOKEN_KEY) || '';
  }

  function setToken(token) {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  }

  async function api(path, options) {
    const opts = options || {};
    const headers = Object.assign({}, opts.headers || {});
    if (!(opts.body instanceof FormData)) {
      headers['Content-Type'] = headers['Content-Type'] || 'application/json';
    }
    const token = getToken();
    if (token) headers.Authorization = 'Bearer ' + token;

    const res = await fetch(apiBase() + path, Object.assign({}, opts, { headers }));
    let data = null;
    try {
      data = await res.json();
    } catch (e) {
      data = { success: false, message: 'Invalid server response' };
    }

    if (res.status === 401 && !path.includes('/api/auth/login')) {
      setToken('');
      if (!/\/login(\.html)?$/.test(location.pathname)) {
        location.href = '/admin/login';
      }
    }

    if (!res.ok) {
      const err = new Error((data && data.message) || 'Request failed');
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  async function download(path, filename) {
    const headers = {};
    const token = getToken();
    if (token) headers.Authorization = 'Bearer ' + token;
    const res = await fetch(apiBase() + path, { headers });
    if (res.status === 401) {
      setToken('');
      if (!/\/login(\.html)?$/.test(location.pathname)) location.href = '/admin/login';
      throw new Error('Please sign in again');
    }
    if (!res.ok) {
      let message = 'Download failed';
      try {
        const data = await res.json();
        if (data && data.message) message = data.message;
      } catch (e) {}
      throw new Error(message);
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename || 'download';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function assetUrl(path) {
    if (!path) return '';
    if (/^https?:\/\//i.test(path) || path.startsWith('/uploads/')) return path;
    if (path.startsWith('assests/') || path.startsWith('/assests/')) {
      return path.startsWith('/') ? path : '/' + path;
    }
    if (path.startsWith('/')) return path;
    return '/' + path;
  }

  function formatDate(iso) {
    if (!iso) return '-';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString();
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  window.PreseviAdmin = {
    api,
    download,
    getToken,
    setToken,
    assetUrl,
    formatDate,
    escapeHtml,
    requireAuth: async function () {
      if (!getToken()) {
        location.href = '/admin/login';
        return false;
      }
      try {
        await api('/api/auth/me');
        return true;
      } catch (e) {
        setToken('');
        location.href = '/admin/login';
        return false;
      }
    },
    logout: function () {
      setToken('');
      location.href = '/admin/login';
    }
  };
})();
