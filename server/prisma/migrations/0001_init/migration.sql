-- CreateTable
CREATE TABLE `StatusCode` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `code` VARCHAR(191) NOT NULL,
    `label` VARCHAR(191) NOT NULL,
    `description` VARCHAR(191) NULL,
    `accentColor` VARCHAR(191) NOT NULL DEFAULT '#0f172a',
    `backgroundColor` VARCHAR(191) NOT NULL DEFAULT '#e0f2fe',
    `textColor` VARCHAR(191) NOT NULL DEFAULT '#0f172a',
    `order` INTEGER NOT NULL DEFAULT 0,
    `isDefault` BOOLEAN NOT NULL DEFAULT false,

    UNIQUE INDEX `StatusCode_code_key`(`code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `RadioCode` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `code` VARCHAR(191) NOT NULL,
    `label` VARCHAR(191) NOT NULL,
    `description` VARCHAR(191) NULL,
    `color` VARCHAR(191) NOT NULL DEFAULT '#0f172a',
    `textColor` VARCHAR(191) NOT NULL DEFAULT '#f8fafc',
    `category` VARCHAR(191) NOT NULL DEFAULT 'Funk',
    `order` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `RadioCode_code_key`(`code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Unit` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `callsign` VARCHAR(191) NOT NULL,
    `radioName` VARCHAR(191) NOT NULL,
    `statusId` INTEGER NOT NULL,
    `remarks` VARCHAR(512) NULL,
    `priority` INTEGER NOT NULL DEFAULT 0,
    `dnPrimary` VARCHAR(32) NULL,
    `primaryName` VARCHAR(64) NULL,
    `primaryRank` VARCHAR(64) NULL,
    `dnCaller` VARCHAR(32) NULL,
    `callerName` VARCHAR(64) NULL,
    `callerRank` VARCHAR(64) NULL,
    `dnPassenger` VARCHAR(32) NULL,
    `passengerName` VARCHAR(64) NULL,
    `passengerRank` VARCHAR(64) NULL,
    `dnInterior` VARCHAR(32) NULL,
    `interiorName` VARCHAR(64) NULL,
    `interiorRank` VARCHAR(64) NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Unit` ADD CONSTRAINT `Unit_statusId_fkey` FOREIGN KEY (`statusId`) REFERENCES `StatusCode`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

