import { Elysia } from "elysia";
import { pool } from "./db";
import { usersRoute } from "./routes/users-route";

const port = Number(process.env.PORT ?? 3000);

const app = new Elysia()
  .get("/", () => "hello world")
  .get("/health", async ({ set }) => {
    try {
      await pool.query("SELECT 1");
      return { status: "ok", database: "connected" };
    } catch {
      set.status = 503;
      return { status: "degraded", database: "disconnected" };
    }
  })
  .use(usersRoute)
  .listen(port);

console.log(`Server is running at http://${app.server?.hostname}:${app.server?.port}`);

export type App = typeof app;
