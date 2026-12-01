# finus-admin

FINUS owner backend: the front-end web pages only. There is no data, key or password in this repository.
The data comes from the `finus-admin` Supabase Edge function, and only after LINE Login shows the viewer is the owner.

- Preview with fake data: open the page with `?demo=1`
- `config.js` holds public settings only: the LIFF ID and the API address.
- The source of truth for the API and SQL is in `finus-jun-booking` (`admin/`, `database/admin-v127.sql`).

## License
Proprietary. All rights reserved by FINUS SALON (JUN). See LICENSE. Viewing this public front end grants no right to copy or reuse it.
