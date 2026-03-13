// Test image generation with raw fetch (matching the actual API format)
async function test() {
  try {
    console.log('Testing image generation...');
    const res = await fetch('https://api.vveai.com/v1/image/generations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer sk-ZlReoKoyjBfDp5YmB899A1Ee8b334dD8Ae3bA6490e901123',
      },
      body: JSON.stringify({
        model: 'nano-banana-2-0.5k',
        prompt: '一张逼真的高分辨率照片，拍摄的是繁忙的城市街道',
        size: '3:4',
      }),
    });

    console.log('Status:', res.status);
    if (!res.ok) {
      const text = await res.text();
      console.error('Error body:', text);
      return;
    }

    const data = await res.json();
    console.log('Response keys:', Object.keys(data));
    if (data.data?.[0]) {
      const item = data.data[0];
      if (item.url) console.log('Got URL:', item.url.slice(0, 80) + '...');
      if (item.b64_json) console.log('Got b64_json, length:', item.b64_json.length);
    }
    console.log('Usage:', data.usage);
  } catch (err) {
    console.error('Error:', err.message);
  }
}

test();
