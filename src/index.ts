import { app } from "./app";
import { env } from "./config/env.js";

app.listen(env.port, () => {
  console.log(`Sinutre roda em ${env.port}`);
});