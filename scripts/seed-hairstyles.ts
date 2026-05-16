import { PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding hairstyles...");

  const hairstyles = [
    // Female - Short
    {
      name: "Pixie Cut",
      slug: "pixie-cut",
      description: "Potongan super pendek yang bold dan playful. Tunjukkan fitur wajahmu dengan percaya diri!",
      category: "short",
      gender: "female",
      faceShapes: ["oval", "heart", "long"],
      textureTypes: ["straight", "wavy"],
      overlayUrl: "/hairstyles/female/pixie-cut.svg",
      thumbnailUrl: "/hairstyles/female/pixie-cut-thumb.png",
      sortOrder: 1,
    },
    {
      name: "Bob Prancis",
      slug: "french-bob",
      description: "French bob yang chic dan effortless. Potongan pendek se-dagu dengan poni tipis yang manis.",
      category: "short",
      gender: "female",
      faceShapes: ["oval", "round", "heart"],
      textureTypes: ["straight", "wavy"],
      overlayUrl: "/hairstyles/female/french-bob.svg",
      thumbnailUrl: "/hairstyles/female/french-bob-thumb.png",
      sortOrder: 2,
    },
    {
      name: "Bob Layer",
      slug: "bob-layer",
      description: "Potongan bob dengan layer ringan yang memberi volume natural. Cocok untuk wajah oval dan bulat.",
      category: "short",
      gender: "female",
      faceShapes: ["oval", "round", "square"],
      textureTypes: ["straight", "wavy", "curly"],
      overlayUrl: "/hairstyles/female/bob-layer.svg",
      thumbnailUrl: "/hairstyles/female/bob-layer-thumb.png",
      sortOrder: 3,
    },
    // Female - Medium
    {
      name: "Lob (Long Bob)",
      slug: "lob",
      description: "Bob panjang se-bahu yang versatile. Bisa di-styling berbagai cara, dari sleek sampai messy.",
      category: "medium",
      gender: "female",
      faceShapes: ["oval", "round", "square", "heart"],
      textureTypes: ["straight", "wavy"],
      overlayUrl: "/hairstyles/female/lob.svg",
      thumbnailUrl: "/hairstyles/female/lob-thumb.png",
      sortOrder: 4,
    },
    {
      name: "Shaggy Cut",
      slug: "shaggy-cut",
      description: "Potongan shaggy dengan layer bertingkat yang bikin rambut terlihat berisi dan berdimensi.",
      category: "medium",
      gender: "female",
      faceShapes: ["oval", "long", "heart"],
      textureTypes: ["wavy", "curly"],
      overlayUrl: "/hairstyles/female/shaggy-cut.svg",
      thumbnailUrl: "/hairstyles/female/shaggy-cut-thumb.png",
      sortOrder: 5,
    },
    // Female - Long
    {
      name: "Layer Panjang",
      slug: "long-layers",
      description: "Rambut panjang dengan layer bertingkat yang bikin gerakan rambut lebih hidup dan berdimensi.",
      category: "long",
      gender: "female",
      faceShapes: ["oval", "round", "square", "heart"],
      textureTypes: ["straight", "wavy", "curly"],
      overlayUrl: "/hairstyles/female/long-layers.svg",
      thumbnailUrl: "/hairstyles/female/long-layers-thumb.png",
      sortOrder: 6,
    },
    {
      name: "Curtain Bangs",
      slug: "curtain-bangs",
      description: "Poni curtain yang frame wajah dengan lembut. Bikin tampilan lebih fresh tanpa potong pendek.",
      category: "long",
      gender: "female",
      faceShapes: ["oval", "round", "long", "square"],
      textureTypes: ["straight", "wavy"],
      overlayUrl: "/hairstyles/female/curtain-bangs.svg",
      thumbnailUrl: "/hairstyles/female/curtain-bangs-thumb.png",
      sortOrder: 7,
    },
    // Male - Short
    {
      name: "Textured Crop",
      slug: "textured-crop",
      description: "Potongan pendek bertekstur yang low maintenance. Cocok untuk gaya kasual sehari-hari.",
      category: "short",
      gender: "male",
      faceShapes: ["oval", "round", "square"],
      textureTypes: ["straight", "wavy"],
      overlayUrl: "/hairstyles/male/textured-crop.svg",
      thumbnailUrl: "/hairstyles/male/textured-crop-thumb.png",
      sortOrder: 10,
    },
    {
      name: "Undercut",
      slug: "undercut",
      description: "Potongan undercut yang clean dan modern. Sisi pendek, atas panjang untuk styling fleksibel.",
      category: "short",
      gender: "male",
      faceShapes: ["oval", "square", "heart"],
      textureTypes: ["straight", "wavy"],
      overlayUrl: "/hairstyles/male/undercut.svg",
      thumbnailUrl: "/hairstyles/male/undercut-thumb.png",
      sortOrder: 11,
    },
    {
      name: "Buzz Cut",
      slug: "buzz-cut",
      description: "Potongan super pendek yang maskulin dan praktis. Tunjukkan bentuk kepala yang keren!",
      category: "short",
      gender: "male",
      faceShapes: ["oval", "square"],
      textureTypes: ["straight", "wavy", "curly", "coily"],
      overlayUrl: "/hairstyles/male/buzz-cut.svg",
      thumbnailUrl: "/hairstyles/male/buzz-cut-thumb.png",
      sortOrder: 12,
    },
    // Male - Medium
    {
      name: "Side Part",
      slug: "side-part",
      description: "Klasik side part yang timeless. Cocok untuk look formal maupun kasual.",
      category: "medium",
      gender: "male",
      faceShapes: ["oval", "round", "heart"],
      textureTypes: ["straight", "wavy"],
      overlayUrl: "/hairstyles/male/side-part.svg",
      thumbnailUrl: "/hairstyles/male/side-part-thumb.png",
      sortOrder: 13,
    },
    {
      name: "French Crop",
      slug: "french-crop",
      description: "French crop dengan poni depan yang clean. Modern dan low maintenance.",
      category: "medium",
      gender: "male",
      faceShapes: ["oval", "long", "square"],
      textureTypes: ["straight", "wavy"],
      overlayUrl: "/hairstyles/male/french-crop.svg",
      thumbnailUrl: "/hairstyles/male/french-crop-thumb.png",
      sortOrder: 14,
    },
    // Male - Long
    {
      name: "Medium Flow",
      slug: "medium-flow",
      description: "Rambut medium panjang yang flowy dan effortless. Buat look yang relaxed tapi tetap stylish.",
      category: "long",
      gender: "male",
      faceShapes: ["oval", "heart"],
      textureTypes: ["straight", "wavy"],
      overlayUrl: "/hairstyles/male/medium-flow.svg",
      thumbnailUrl: "/hairstyles/male/medium-flow-thumb.png",
      sortOrder: 15,
    },
    {
      name: "Man Bun",
      slug: "man-bun",
      description: "Rambut panjang diikat ke belakang. Bold, confident, dan beda dari yang lain.",
      category: "long",
      gender: "male",
      faceShapes: ["oval", "square", "heart"],
      textureTypes: ["straight", "wavy", "curly"],
      overlayUrl: "/hairstyles/male/man-bun.svg",
      thumbnailUrl: "/hairstyles/male/man-bun-thumb.png",
      sortOrder: 16,
    },
  ];

  for (const hairstyle of hairstyles) {
    await prisma.hairstyle.upsert({
      where: { slug: hairstyle.slug },
      update: hairstyle,
      create: hairstyle,
    });
    console.log(`  ✓ ${hairstyle.name}`);
  }

  console.log(`\nSeeded ${hairstyles.length} hairstyles!`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
