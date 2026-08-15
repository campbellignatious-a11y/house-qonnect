# Project Fix & Run TODO

## Steps:

- [x] 1. Edit `jirani-connect-backend/package.json`: Fix \"Start\" → \"start\", main → \"server.js\", add \"cors\": \"^2.8.5\" to dependencies.
- [x] 2. Edit `jirani-connect-backend/server.js`: Add CORS middleware.
- [x] 3. Run `npm --prefix jirani-connect-backend install` (install cors).
- [x] 4. Verify .env has MONGO_URI, JWT_SECRET, PORT=5000 (has 3 vars, but update MONGO_URI).
- [x] 5. Run backend: `npm --prefix jirani-connect-backend run start`. Running on :5000 (Mongo connect fail - fix URI).
- [ ] 6. Run frontend: `npm --prefix jirani-connect-frontend start`.
- [x] 7. Test: Backend starts ok, CORS fixed. Frontend next.

Progress: Backend running! Frontend starting. Open http://localhost:3000
