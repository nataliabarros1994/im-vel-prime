import { app } from "./app";
import { env } from "./config/env";

app.listen(env.port, () => {
  console.log(`[ImóvelPrime API] http://localhost:${env.port}`);
});
