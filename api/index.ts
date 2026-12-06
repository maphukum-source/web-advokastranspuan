/// <reference types="node" />
import { createApiApp } from '../src/server/createApiApp.ts';

const app = createApiApp({ allowRootPrefix: true });

export default app;
