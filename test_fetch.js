const fetch = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));

async function testFetch() {
    try {
        const res = await fetch('http://127.0.0.1:5000/api/restaurants/explore');
        if (res.ok) {
            const data = await res.json();
            console.log('Count:', data.length);
            if (data.length > 0) {
                console.log('First Item Location:', JSON.stringify(data[0].location));
            }
        } else {
            console.log('Error status:', res.status, await res.text());
        }
    } catch (err) {
        console.error('Fetch failed:', err);
    }
}

testFetch();
