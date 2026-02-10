export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    
    // Mengambil path dan query string dari request asli
    // Contoh: /dramabox/trending?page=1
    const targetPath = url.pathname; 
    const targetQuery = url.search;

    // URL Target Upstream API
    const upstream = 'https://api.sansekai.my.id/api';
    
    // Gabungkan menjadi URL tujuan akhir
    const finalUrl = `${upstream}${targetPath}${targetQuery}`;
    
    // Siapkan header yang bersih dan aman (meniru browser asli)
    const requestHeaders = {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Referer': 'https://api.sansekai.my.id/',
      'Origin': 'https://api.sansekai.my.id',
      'Accept': 'application/json, text/plain, */*',
      'Accept-Language': 'en-US,en;q=0.9',
    };

    // Buat request baru ke server upstream
    const newRequest = new Request(finalUrl, {
      method: request.method,
      headers: requestHeaders,
      redirect: 'follow'
    });

    try {
      const response = await fetch(newRequest);
      
      // Ambil body dan status dari upstream
      const body = await response.arrayBuffer();
      
      // Kirim balik respon ke server Anda dengan tambahan header CORS
      return new Response(body, {
        status: response.status,
        statusText: response.statusText,
        headers: {
          ...Object.fromEntries(response.headers),
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, HEAD, POST, OPTIONS',
          'Access-Control-Allow-Headers': '*',
          'X-Proxy-By': 'Cloudflare-Worker-Jelantik'
        }
      });

    } catch (e) {
      return new Response(JSON.stringify({ 
        success: false, 
        error: "Worker Proxy Error", 
        message: e.message 
      }), { 
        status: 500,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
      });
    }
  },
};
