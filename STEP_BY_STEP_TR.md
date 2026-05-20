# CourtReserve Kurulum Notlari

## 1. Klasoru Acma

VS Code icinde proje klasoru acilir:

```text
C:\Users\KAYRA EGE KOSAOĞLU\Desktop\CourtReserve
```

## 2. Gerekli Paketleri Yukleme

Terminal proje klasorundeyken calistirilir:

```bash
npm install
```

Bu komuttan sonra `node_modules` klasoru olusur. Bu klasor cok buyuktur ve teslim dosyasina eklenmez.
Projede `.npmrc` dosyasi oldugu icin gereksiz kurulum scriptleri calismaz.

## 3. Projeyi Baslatma

```bash
npm start
```

Eger `npm start` calismazsa proje klasorundeki `START_PROJECT.bat` dosyasina cift tiklanabilir.

Tarayicida acilacak adres:

```text
http://localhost:3000
```

## 4. Swagger

API dokumantasyonu icin:

```text
http://localhost:3000/api-docs
```

## 5. Test

```bash
npm test
```

## 6. Kontrol Edilecekler

- Register ve login calisiyor.
- Kullanici token ile sisteme giriyor.
- Her kullanici sadece kendi rezervasyonlarini goruyor.
- Ayni saha ayni saat araliginda iki kez rezerve edilemiyor.
- Rezervasyon ekleme, listeleme, guncelleme ve silme calisiyor.
- Swagger sayfasi aciliyor.

## 7. Teslim Icin

ZIP dosyasina su klasorler eklenmez:

```text
node_modules
data
```

Projeyi alan kisi su komutla paketleri tekrar yukleyebilir:

```bash
npm install
```
