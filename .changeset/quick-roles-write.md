---
'@litehex/node-vault': patch
---

fix: `aws.role()` now writes to `/aws/roles/:name`, and `aws.lease()` reads with `GET`
