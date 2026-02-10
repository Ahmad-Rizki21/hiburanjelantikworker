export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const targetPath = url.pathname; 
    const targetQuery = url.search;
    const upstream = 'https://api.sansekai.my.id/api';
    const finalUrl = `${upstream}${targetPath}${targetQuery}`;

    // Fungsi untuk membuat IP Indonesia Palsu (Random)
    // Range 36.x.x.x sering dipakai Telkomsel/Indihome
    const randomIP = () => `36.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
    const fakeIP = randomIP();

    const requestHeaders = new Headers();
    
    // Header Wajib Penyamaran
    requestHeaders.set('User-Agent', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36');
    requestHeaders.set('Referer', 'https://sansekai.my.id/'); 
    requestHeaders.set('Origin', 'https://sansekai.my.id');
    
    // Header IP Spoofing agar dikira user asli Indonesia
    requestHeaders.set('X-Forwarded-For', fakeIP);
    requestHeaders.set('X-Real-IP', fakeIP);
    requestHeaders.set('Client-IP', fakeIP);
    requestHeaders.set('True-Client-IP', fakeIP);

    requestHeaders.set('Accept', 'application/json, text/plain, */*');
    requestHeaders.set('Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7');
    requestHeaders.set('Cache-Control', 'no-cache');

    const newRequest = new Request(finalUrl, {
      method: request.method,
      headers: requestHeaders,
      redirect: 'follow'
    });

    try {
      const response = await fetch(newRequest);
      const body = await response.arrayBuffer();
      
      return new Response(body, {
        status: response.status,
        statusText: response.statusText,
        headers: {
          ...Object.fromEntries(response.headers),
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, HEAD, POST, OPTIONS',
          'X-Debug-Fake-IP': fakeIP
        }
      });

    } catch (e) {
      return new Response(JSON.stringify({ error: e.message }), { status: 500 });
    }
  },
};
