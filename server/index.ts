import { app } from './app.ts';
const PORT = process.env.STUB_PORT || 3001;
app.listen(Number(PORT), '127.0.0.1', () => {
  console.log(`[Stub Server] API is running on http://localhost:${PORT}`);
});
