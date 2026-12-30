-- AlterTable
ALTER TABLE "WebsiteSetting" ADD COLUMN     "smtpAppPassword" TEXT,
ADD COLUMN     "smtpUser" TEXT,
ALTER COLUMN "contactPhone" SET DEFAULT '9345733128',
ALTER COLUMN "contactEmail" SET DEFAULT 'bharathbharathkumar807@gmail.com',
ALTER COLUMN "whatsappNumber" SET DEFAULT '919345733128',
ALTER COLUMN "instagramHandle" SET DEFAULT 'bk.boutique',
ALTER COLUMN "instagramUrl" SET DEFAULT 'https://instagram.com/bk.boutique',
ALTER COLUMN "shopAddress" SET DEFAULT '73, Pettavaithalai, Trichy, Tamil Nadu',
ALTER COLUMN "googleMapsUrl" SET DEFAULT 'https://maps.google.com/?q=73+Pettavaithalai+Trichy+Tamil+Nadu';
