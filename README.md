# Wedding Drive Uploader

Aplicatie Next.js simpla pentru invitati la nunta: selecteaza mai multe poze si video din Android sau iPhone si le incarca direct intr-un folder Google Drive.

## Ce face

- pagina publica cu cod de acces al evenimentului
- selectie multipla pentru `image/*` si `video/*`
- upload server-side in Google Drive prin Service Account
- validare simpla pentru tip de fisier, numar de fisiere si dimensiune

## Configurare Google Drive

1. Creeaza un proiect in Google Cloud.
2. Activeaza Google Drive API.
3. Creeaza un Service Account.
4. Genereaza o cheie JSON pentru acel Service Account.
5. In Google Drive, deschide folderul de nunta si da Share catre email-ul Service Account cu rol `Editor`.
6. Copiaza `Folder ID` din URL-ul folderului.

Exemplu URL:

```text
https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOpQrStUvWxYz
```

Folder ID este partea finala:

```text
1AbCdEfGhIjKlMnOpQrStUvWxYz
```

## Variabile de mediu

Copiaza valorile din `env.sample.txt` intr-un fisier local `.env.local` si completeaza datele reale.

Variabile necesare:

- `EVENT_ACCESS_CODE`
- `GOOGLE_DRIVE_FOLDER_ID`
- `GOOGLE_SERVICE_ACCOUNT_EMAIL`
- `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY`

Pentru cheia privata, pastreaza newline-urile sub forma `\n` in fisierul `.env.local`.

## Rulare locala

```bash
npm install
npm run dev
```

Aplicatia ruleaza implicit pe `http://localhost:3000`.

## Deploy pe Vercel

1. Creeaza un proiect nou in Vercel din acest folder.
2. Adauga toate variabilele din `.env.local` in `Project Settings > Environment Variables`.
3. Fa deploy.
4. Testeaza upload-ul de pe Android si iPhone.

## Limite MVP curente

- maximum 30 fisiere per request
- maximum 100 MB per fisier
- fara progres individual per fisier
- fara retry automat
