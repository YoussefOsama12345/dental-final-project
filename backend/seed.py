import os
from datetime import date, time, timedelta

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "dentist.settings")

import django
import requests

django.setup()

from django.contrib.auth import get_user_model
from django.core.files.base import ContentFile
from django.db import connection, transaction
from django.utils import timezone

from apps.patient.models import PatientDoctorRelationship, PatientProfile
from apps.portofolio.models import Appointment, DentistProfile, Gallery, Testimonial


SEED_EMAIL_DOMAIN = "dentai.seed"
DEFAULT_PASSWORD = "DentAI12345"
UNSPLASH_ACCESS_KEY = os.getenv("UNSPLASH_ACCESS_KEY", "").strip()
UNSPLASH_API_URL = "https://api.unsplash.com/search/photos"
UNSPLASH_TIMEOUT = 20
DOWNLOAD_TIMEOUT = 30

DOCTORS = [
    {
        "username": "seed_dr_amina_hassan",
        "email": "amina.hassan@dentai.seed",
        "first_name": "Amina",
        "last_name": "Hassan",
        "phone_number": "01010000001",
        "profile_picture": "https://images.unsplash.com/photo-1559839734-2b71ea197ec2",
        "specialty": "General Dentistry",
        "about_me": "General dentist focused on preventive care, painless fillings, and clear treatment plans for families and first-time patients.",
        "years_of_experience": 12,
        "profile_image": "https://images.unsplash.com/photo-1559839734-2b71ea197ec2",
        "certificate": "https://images.unsplash.com/photo-1450101499163-c8848c66ca85",
    },
    {
        "username": "seed_dr_omar_mansour",
        "email": "omar.mansour@dentai.seed",
        "first_name": "Omar",
        "last_name": "Mansour",
        "phone_number": "01010000002",
        "profile_picture": "https://images.unsplash.com/photo-1622253692010-333f2da6031d",
        "specialty": "Implantology",
        "about_me": "Implant specialist experienced in digital planning, bone-preserving extraction, single-tooth implants, and full-mouth rehabilitation.",
        "years_of_experience": 15,
        "profile_image": "https://images.unsplash.com/photo-1622253692010-333f2da6031d",
        "certificate": "https://images.unsplash.com/photo-1523580846011-d3a5bc25702b",
    },
    {
        "username": "seed_dr_laila_samir",
        "email": "laila.samir@dentai.seed",
        "first_name": "Laila",
        "last_name": "Samir",
        "phone_number": "01010000003",
        "profile_picture": "https://images.unsplash.com/photo-1594824476967-48c8b964273f",
        "specialty": "Cosmetic Dentistry",
        "about_me": "Cosmetic dentist helping patients improve smiles with whitening, veneers, bonding, digital smile design, and conservative esthetic restorations.",
        "years_of_experience": 9,
        "profile_image": "https://images.unsplash.com/photo-1594824476967-48c8b964273f",
        "certificate": "https://images.unsplash.com/photo-1516321318423-f06f85e504b3",
    },
    {
        "username": "seed_dr_youssef_fathy",
        "email": "youssef.fathy@dentai.seed",
        "first_name": "Youssef",
        "last_name": "Fathy",
        "phone_number": "01010000004",
        "profile_picture": "https://images.unsplash.com/photo-1582750433449-648ed127bb54",
        "specialty": "Orthodontics",
        "about_me": "Orthodontist treating crowded teeth, spacing, bite problems, and aligner cases with practical plans for teens and adults.",
        "years_of_experience": 11,
        "profile_image": "https://images.unsplash.com/photo-1582750433449-648ed127bb54",
        "certificate": "https://images.unsplash.com/photo-1519389950473-47ba0277781c",
    },
    {
        "username": "seed_dr_mariam_nabil",
        "email": "mariam.nabil@dentai.seed",
        "first_name": "Mariam",
        "last_name": "Nabil",
        "phone_number": "01010000005",
        "profile_picture": "https://images.unsplash.com/photo-1579684385127-1ef15d508118",
        "specialty": "Pediatric Dentistry",
        "about_me": "Pediatric dentist creating calm visits for children with preventive plans, fluoride care, sealants, and parent-friendly guidance.",
        "years_of_experience": 8,
        "profile_image": "https://images.unsplash.com/photo-1579684385127-1ef15d508118",
        "certificate": "https://images.unsplash.com/photo-1450101499163-c8848c66ca85",
    },
    {
        "username": "seed_dr_karim_adel",
        "email": "karim.adel@dentai.seed",
        "first_name": "Karim",
        "last_name": "Adel",
        "phone_number": "01010000006",
        "profile_picture": "https://images.unsplash.com/photo-1537368910025-700350fe46c7",
        "specialty": "Endodontics",
        "about_me": "Endodontist focused on root canal therapy, retreatment, dental pain diagnosis, and saving natural teeth whenever possible.",
        "years_of_experience": 13,
        "profile_image": "https://images.unsplash.com/photo-1537368910025-700350fe46c7",
        "certificate": "https://images.unsplash.com/photo-1523580846011-d3a5bc25702b",
    },
    {
        "username": "seed_dr_nour_elmasry",
        "email": "nour.elmasry@dentai.seed",
        "first_name": "Nour",
        "last_name": "Elmasry",
        "phone_number": "01010000007",
        "profile_picture": "https://images.unsplash.com/photo-1527613426441-4da17471b66d",
        "specialty": "Periodontics",
        "about_me": "Periodontist treating gum inflammation, deep cleaning needs, gum recession, and long-term maintenance for healthy teeth support.",
        "years_of_experience": 10,
        "profile_image": "https://images.unsplash.com/photo-1527613426441-4da17471b66d",
        "certificate": "https://images.unsplash.com/photo-1516321318423-f06f85e504b3",
    },
    {
        "username": "seed_dr_hazem_ali",
        "email": "hazem.ali@dentai.seed",
        "first_name": "Hazem",
        "last_name": "Ali",
        "phone_number": "01010000008",
        "profile_picture": "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d",
        "specialty": "Oral Surgery",
        "about_me": "Oral surgeon handling surgical extractions, wisdom teeth, implant preparation, and emergency dental surgical care.",
        "years_of_experience": 16,
        "profile_image": "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d",
        "certificate": "https://images.unsplash.com/photo-1519389950473-47ba0277781c",
    },
    {
        "username": "seed_dr_salma_fouad",
        "email": "salma.fouad@dentai.seed",
        "first_name": "Salma",
        "last_name": "Fouad",
        "phone_number": "01010000009",
        "profile_picture": "https://images.unsplash.com/photo-1651008376811-b90baee60c1f",
        "specialty": "Prosthodontics",
        "about_me": "Prosthodontist designing crowns, bridges, dentures, implant-supported restorations, and natural-looking replacements for missing teeth.",
        "years_of_experience": 14,
        "profile_image": "https://images.unsplash.com/photo-1651008376811-b90baee60c1f",
        "certificate": "https://images.unsplash.com/photo-1450101499163-c8848c66ca85",
    },
    {
        "username": "seed_dr_mohamed_zaki",
        "email": "mohamed.zaki@dentai.seed",
        "first_name": "Mohamed",
        "last_name": "Zaki",
        "phone_number": "01010000010",
        "profile_picture": "https://images.unsplash.com/photo-1550831107-1553da8c8464",
        "specialty": "General Dentistry",
        "about_me": "General dentist combining routine checkups, restorative dentistry, patient education, and follow-up care for long-term oral health.",
        "years_of_experience": 7,
        "profile_image": "https://images.unsplash.com/photo-1550831107-1553da8c8464",
        "certificate": "https://images.unsplash.com/photo-1523580846011-d3a5bc25702b",
    },
]

PATIENTS = [
    {
        "username": "seed_patient_mona_ahmed",
        "email": "mona.ahmed@dentai.seed",
        "first_name": "Mona",
        "last_name": "Ahmed",
        "phone_number": "01120000001",
        "profile_picture": "https://images.unsplash.com/photo-1494790108377-be9c29b29330",
        "gender": "Female",
        "address": "Nasr City",
        "date_of_birth": date(1993, 4, 18),
    },
    {
        "username": "seed_patient_ahmed_kamal",
        "email": "ahmed.kamal@dentai.seed",
        "first_name": "Ahmed",
        "last_name": "Kamal",
        "phone_number": "01120000002",
        "profile_picture": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e",
        "gender": "Male",
        "address": "Heliopolis",
        "date_of_birth": date(1988, 9, 2),
    },
    {
        "username": "seed_patient_farida_saleh",
        "email": "farida.saleh@dentai.seed",
        "first_name": "Farida",
        "last_name": "Saleh",
        "phone_number": "01120000003",
        "profile_picture": "https://images.unsplash.com/photo-1438761681033-6461ffad8d80",
        "gender": "Female",
        "address": "Maadi",
        "date_of_birth": date(1997, 1, 25),
    },
    {
        "username": "seed_patient_ziad_hany",
        "email": "ziad.hany@dentai.seed",
        "first_name": "Ziad",
        "last_name": "Hany",
        "phone_number": "01120000004",
        "profile_picture": "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d",
        "gender": "Male",
        "address": "Dokki",
        "date_of_birth": date(1991, 12, 8),
    },
    {
        "username": "seed_patient_nadine_tarek",
        "email": "nadine.tarek@dentai.seed",
        "first_name": "Nadine",
        "last_name": "Tarek",
        "phone_number": "01120000005",
        "profile_picture": "https://images.unsplash.com/photo-1544005313-94ddf0286df2",
        "gender": "Female",
        "address": "Zamalek",
        "date_of_birth": date(1995, 6, 14),
    },
]

GALLERY_IMAGES = [
    "https://images.unsplash.com/photo-1606811841689-23dfddce3e95",
    "https://images.unsplash.com/photo-1609840114035-3c981b782dfe",
    "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5",
    "https://images.unsplash.com/photo-1629909613654-28e377c37b09",
    "https://images.unsplash.com/photo-1629909615184-74f495363b67",
    "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d",
    "https://images.unsplash.com/photo-1606811971618-4486d14f3f99",
    "https://images.unsplash.com/photo-1581595220892-b0739db3ba8c",
    "https://images.unsplash.com/photo-1598256989800-fe5f95da9787",
    "https://images.unsplash.com/photo-1584982751601-97dcc096659c",
]

REVIEW_TEXTS = [
    "The consultation was clear and calm. I understood every step of the treatment plan.",
    "Very professional clinic, gentle care, and excellent follow-up after my appointment.",
    "The doctor explained the scan results clearly and made the whole visit comfortable.",
    "Great experience from booking to treatment. The team was organized and friendly.",
    "I felt listened to, and the dental work was done carefully with minimal discomfort.",
]

_unsplash_cache = {}
_downloaded_image_count = 0


def append_image_params(url, width=900, height=None):
    separator = "&" if "?" in url else "?"
    params = f"auto=format&fit=crop&w={width}&q=85"
    if height:
        params += f"&h={height}"
    return f"{url}{separator}{params}"


def unsplash_headers():
    if not UNSPLASH_ACCESS_KEY:
        return {}
    return {
        "Authorization": f"Client-ID {UNSPLASH_ACCESS_KEY}",
        "Accept-Version": "v1",
    }


def get_unsplash_results(query, orientation):
    cache_key = (query, orientation)
    if cache_key in _unsplash_cache:
        return _unsplash_cache[cache_key]
    if not UNSPLASH_ACCESS_KEY:
        _unsplash_cache[cache_key] = []
        return []

    response = requests.get(
        UNSPLASH_API_URL,
        headers=unsplash_headers(),
        params={"query": query, "orientation": orientation, "per_page": 30},
        timeout=UNSPLASH_TIMEOUT,
    )
    response.raise_for_status()
    results = response.json().get("results", [])
    _unsplash_cache[cache_key] = results
    return results


def track_unsplash_download(photo):
    download_location = photo.get("links", {}).get("download_location")
    if not download_location:
        return None

    response = requests.get(
        download_location,
        headers=unsplash_headers(),
        timeout=UNSPLASH_TIMEOUT,
    )
    response.raise_for_status()
    return response.json().get("url")


def get_unsplash_image_url(
    query, fallback_url, index=0, orientation="portrait", width=900
):
    try:
        results = get_unsplash_results(query, orientation)
        if results:
            photo = results[index % len(results)]
            download_url = track_unsplash_download(photo)
            return download_url or photo.get("urls", {}).get("regular") or fallback_url
    except requests.RequestException as exc:
        print(f"Unsplash API failed for '{query}', using fallback: {exc}")

    return append_image_params(fallback_url, width=width)


def get_image_response(url, timeout):
    last_error = None
    for _ in range(3):
        try:
            response = requests.get(
                url,
                headers={"User-Agent": "DentAI seed/1.0"},
                timeout=timeout,
            )
            if response.status_code < 500:
                return response
            last_error = requests.HTTPError(f"{response.status_code} from {url}")
        except requests.RequestException as exc:
            last_error = exc
    if last_error:
        raise last_error
    raise requests.RequestException(f"Failed to fetch {url}")


def download_image(url):
    response = get_image_response(url, DOWNLOAD_TIMEOUT)
    response.raise_for_status()
    content_type = response.headers.get("Content-Type", "")
    if not content_type.startswith("image/"):
        raise ValueError(f"Expected image response from {url}, got {content_type}")
    return response.content, content_type


def extension_for_content_type(content_type):
    if "png" in content_type:
        return ".png"
    if "webp" in content_type:
        return ".webp"
    return ".jpg"


def save_remote_image(instance, field_name, url, filename_prefix):
    global _downloaded_image_count

    image_bytes, content_type = download_image(url)
    filename = f"{filename_prefix}{extension_for_content_type(content_type)}"
    getattr(instance, field_name).save(filename, ContentFile(image_bytes), save=True)
    _downloaded_image_count += 1


def safe_filename(value):
    return "".join(char if char.isalnum() else "-" for char in value).strip("-").lower()


def image_query_for_doctor(data):
    if data["specialty"] in {"Orthodontics", "Pediatric Dentistry"}:
        return f"{data['specialty']} doctor portrait"
    return f"{data['specialty']} dentist portrait"


def validate_seed_data():
    image_fields = []
    for doctor in DOCTORS:
        image_fields.extend(
            [
                (doctor["username"], "profile_picture", doctor["profile_picture"]),
                (doctor["username"], "profile_image", doctor["profile_image"]),
                (doctor["username"], "certificate", doctor["certificate"]),
            ]
        )
    for patient in PATIENTS:
        image_fields.append(
            (patient["username"], "profile_picture", patient["profile_picture"])
        )
    for index, image in enumerate(GALLERY_IMAGES, start=1):
        image_fields.append((f"gallery_{index}", "image", image))

    too_long = [field for field in image_fields if len(field[2]) > 100]
    if too_long:
        details = ", ".join(f"{owner}.{field}" for owner, field, _ in too_long)
        raise ValueError(f"ImageField URLs must be 100 characters or fewer: {details}")

    invalid_images = []
    checked_urls = set()
    for owner, field, url in image_fields:
        if url in checked_urls:
            continue
        checked_urls.add(url)
        try:
            response = get_image_response(append_image_params(url, width=300), 30)
            content_type = response.headers.get("Content-Type", "")
            if response.status_code >= 400 or not content_type.startswith("image/"):
                invalid_images.append(
                    f"{owner}.{field}: {response.status_code} {content_type}"
                )
        except requests.RequestException as exc:
            invalid_images.append(f"{owner}.{field}: {exc}")

    if invalid_images:
        raise ValueError("Invalid seed image URLs: " + "; ".join(invalid_images))


def delete_legacy_references(user_ids):
    if not user_ids:
        return {}

    existing_tables = set(connection.introspection.table_names())
    legacy_tables = {
        "users_staff": "user_id",
        "clinic_clinicreview": "patient_id",
        "clinic_clinicappointment": "patient_id",
    }
    placeholders = ", ".join(["%s"] * len(user_ids))
    deleted = {}

    with connection.cursor() as cursor:
        for table, column in legacy_tables.items():
            if table not in existing_tables:
                continue
            cursor.execute(
                f"delete from {table} where {column} in ({placeholders})", user_ids
            )
            deleted[table] = cursor.rowcount

    return deleted


def reset_seed_data():
    User = get_user_model()
    user_ids = list(
        User.objects.filter(email__endswith=f"@{SEED_EMAIL_DOMAIN}").values_list(
            "id", flat=True
        )
    )
    legacy_deleted = delete_legacy_references(user_ids)
    deleted = User.objects.filter(id__in=user_ids).delete() if user_ids else (0, {})
    return user_ids, legacy_deleted, deleted


def create_user(data, image_query, image_index=0):
    User = get_user_model()
    user = User.objects.create_user(
        username=data["username"],
        email=data["email"],
        password=DEFAULT_PASSWORD,
        first_name=data["first_name"],
        last_name=data["last_name"],
        phone_number=data["phone_number"],
        is_active=True,
        is_email_verified=True,
    )
    image_url = get_unsplash_image_url(
        image_query,
        data["profile_picture"],
        index=image_index,
        orientation="portrait",
        width=700,
    )
    save_remote_image(
        user,
        "profile_picture",
        image_url,
        f"seed-user-{safe_filename(data['username'])}",
    )
    return user


def create_patients():
    patients = []
    for index, data in enumerate(PATIENTS):
        user = create_user(data, "patient portrait", index)
        profile = PatientProfile.objects.create(
            user_id=user,
            name=f"{data['first_name']} {data['last_name']}",
            phone=data["phone_number"],
            gender=data["gender"],
            address=data["address"],
            date_of_birth=data["date_of_birth"],
        )
        patients.append((user, profile))
    return patients


def create_doctors():
    doctors = []
    for index, data in enumerate(DOCTORS):
        user = create_user(data, image_query_for_doctor(data), index)
        profile = DentistProfile.objects.create(
            user_id=user,
            specialty=data["specialty"],
            about_me=data["about_me"],
            years_of_experience=data["years_of_experience"],
            phone_number=data["phone_number"],
        )
        profile_url = get_unsplash_image_url(
            image_query_for_doctor(data),
            data["profile_image"],
            index=index,
            orientation="portrait",
            width=900,
        )
        certificate_url = get_unsplash_image_url(
            "medical certificate diploma",
            data["certificate"],
            index=index,
            orientation="landscape",
            width=1200,
        )
        save_remote_image(
            profile,
            "profile_image",
            profile_url,
            f"seed-doctor-{safe_filename(data['username'])}",
        )
        save_remote_image(
            profile,
            "certificate",
            certificate_url,
            f"seed-certificate-{safe_filename(data['username'])}",
        )
        doctors.append((user, profile, data))
    return doctors


def create_gallery(doctors):
    created = 0
    for index, (_, profile, data) in enumerate(doctors):
        for offset in range(2):
            fallback = GALLERY_IMAGES[(index + offset) % len(GALLERY_IMAGES)]
            image_url = get_unsplash_image_url(
                "modern dental clinic treatment room",
                fallback,
                index=index + offset,
                orientation="landscape",
                width=1200,
            )
            gallery = Gallery.objects.create(
                dentist_id=profile,
                description=(
                    f"{data['specialty']} case photo from Dr. {data['first_name']} "
                    f"{data['last_name']}'s clinic gallery."
                ),
            )
            save_remote_image(
                gallery,
                "image",
                image_url,
                f"seed-gallery-{safe_filename(data['username'])}-{offset + 1}",
            )
            created += 1
    return created


def create_appointments_and_reviews(doctors, patients):
    today = timezone.now().date()
    statuses = ["completed", "upcoming", "cancelled"]
    communication = ["Messaging", "Voice Call", "Video Call"]
    payments = ["Cash", "Credit Card"]
    appointment_count = 0
    testimonial_count = 0
    relationship_count = 0

    for doctor_index, (_, dentist_profile, doctor_data) in enumerate(doctors):
        for patient_offset, status in enumerate(statuses):
            patient_user, patient_profile = patients[
                (doctor_index + patient_offset) % len(patients)
            ]
            if status == "completed":
                appointment_date = today - timedelta(days=doctor_index + 2)
            else:
                appointment_date = today + timedelta(
                    days=doctor_index + patient_offset + 2
                )

            Appointment.objects.create(
                dentist_id=dentist_profile,
                patient=patient_user,
                date=appointment_date,
                time=time(10 + patient_offset, 30),
                duration=time(0, 45),
                notes=(
                    f"Seed {status} visit with Dr. {doctor_data['first_name']} "
                    f"for {doctor_data['specialty'].lower()} care."
                ),
                status=status,
                way_of_communication=communication[
                    (doctor_index + patient_offset) % len(communication)
                ],
                payment_method=payments[
                    (doctor_index + patient_offset) % len(payments)
                ],
            )
            appointment_count += 1

            relationship, created = PatientDoctorRelationship.objects.get_or_create(
                patient_id=patient_profile,
                doctor_id=dentist_profile,
                defaults={
                    "status": "active" if status != "cancelled" else "inactive",
                    "notes": f"Seed relationship for {doctor_data['specialty']} follow-up.",
                },
            )
            if created:
                relationship_count += 1
            elif not relationship.notes:
                relationship.notes = (
                    f"Seed relationship for {doctor_data['specialty']} follow-up."
                )
                relationship.save(update_fields=["notes"])

        for review_offset in range(2):
            patient_user, _ = patients[(doctor_index + review_offset) % len(patients)]
            rating = 5 if (doctor_index + review_offset) % 3 else 4
            Testimonial.objects.create(
                dentist_id=dentist_profile,
                patient=patient_user,
                patient_name=patient_user.get_full_name() or patient_user.username,
                feedback=REVIEW_TEXTS[
                    (doctor_index + review_offset) % len(REVIEW_TEXTS)
                ],
                rating=rating,
                created_at=timezone.now()
                - timedelta(days=doctor_index + review_offset + 1),
            )
            testimonial_count += 1

    return appointment_count, testimonial_count, relationship_count


def run_seed():
    global _downloaded_image_count

    _downloaded_image_count = 0
    validate_seed_data()

    if not UNSPLASH_ACCESS_KEY:
        print(
            "UNSPLASH_ACCESS_KEY is not set; using fixed Unsplash CDN fallbacks and "
            "saving them as real image files."
        )

    with transaction.atomic():
        old_user_ids, legacy_deleted, deleted = reset_seed_data()
        patients = create_patients()
        doctors = create_doctors()
        gallery_count = create_gallery(doctors)
        appointment_count, testimonial_count, relationship_count = (
            create_appointments_and_reviews(doctors, patients)
        )

    print("DentAI seed complete")
    print(f"Removed old seed users: {len(old_user_ids)}")
    print(f"Removed old seed cascade rows: {deleted[0]}")
    if legacy_deleted:
        print(f"Removed old legacy rows: {legacy_deleted}")
    print(f"Created doctors: {len(doctors)}")
    print(f"Created patients: {len(patients)}")
    print(f"Created gallery items: {gallery_count}")
    print(f"Created appointments: {appointment_count}")
    print(f"Created testimonials: {testimonial_count}")
    print(f"Created patient-doctor relationships: {relationship_count}")
    print(f"Downloaded and saved images: {_downloaded_image_count}")
    print(f"Seed login password for every seeded user: {DEFAULT_PASSWORD}")


if __name__ == "__main__":
    run_seed()
