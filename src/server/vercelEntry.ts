/// <reference types="node" />
import { createApiApp } from './createApiApp.ts';

const app = createApiApp({ allowRootPrefix: true });

export default app;
