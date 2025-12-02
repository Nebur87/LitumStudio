const DataSeeder = require('./dataSeeder');

(async () => {
  try {
    const seeder = new DataSeeder();
    const limpiar = process.argv.includes('--clean') || process.argv.includes('--reset');
    await seeder.ejecutarSeeding(limpiar);
    console.log('Seeding completed successfully');
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  }
})();
