/// <reference types="astro/client" />

declare namespace App {
  interface Locals {
    runtime: {
      env: {
        CHAT_LIMITS: KVNamespace;
        AI: any;
        CHAT_DO: DurableObjectNamespace;
        DB: D1Database;
        SESSION: KVNamespace;
        GALLERY_BUCKET: R2Bucket;
        "prod-web-porto": KVNamespace;
      };
    };
  }
}
