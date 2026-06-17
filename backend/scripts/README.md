Seed demo data from the backend folder:

```bash
python seed.py
```

The seed creates 10 doctor accounts with complete dentist profiles, Unsplash images, demo patients, appointments, reviews, gallery items, and patient-doctor relationships.

Set `UNSPLASH_ACCESS_KEY` in `backend/.env` to fetch photos through the official Unsplash API. If it is missing, the seed downloads validated fallback Unsplash images and saves them to the configured Django storage.
