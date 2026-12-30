const call = async (args) => (await fetch('http://127.0.0.1:47122', { method: 'POST', body: JSON.stringify({ name: 'submit', args }) })).text();
console.log(await call({ data: { scenes: { whole: '', break: '', studio: '' } } }));
