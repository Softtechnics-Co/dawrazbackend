import '../lib/db';
import mongoose from 'mongoose';

interface ColourDoc {
  name: string;
  image: string;
  stock: number;
}

interface ProductDoc {
  _id: mongoose.Types.ObjectId;
  colours: (string | ColourDoc)[];
}

async function run(): Promise<void> {
  await mongoose.connect(process.env.MONGODB_URI as string);
  const db = mongoose.connection.db!;

  const products = await db
    .collection<ProductDoc>('products')
    .find({})
    .toArray();

  let updated = 0;

  for (const p of products) {
    if (!Array.isArray(p.colours) || p.colours.length === 0) continue;
    const needsMigration = p.colours.some((c) => typeof c === 'string');
    if (!needsMigration) continue;

    const newColours: ColourDoc[] = p.colours.map((c) =>
      typeof c === 'string' ? { name: c, image: '', stock: 0 } : c
    );

    await db
      .collection('products')
      .updateOne({ _id: p._id }, { $set: { colours: newColours } });

    updated++;
  }

  console.log(`Migration complete. ${updated} products updated.`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});