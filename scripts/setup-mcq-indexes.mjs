/**
 * MongoDB Index Setup for MCQs Collection
 * 
 * Run this script once to create the necessary indexes for optimal performance
 * 
 * Usage:
 * 1. Ensure MONGODB_URI is set in .env.local
 * 2. Run: node scripts/setup-mcq-indexes.js
 */

import { MongoClient } from 'mongodb';

async function setupIndexes() {
  if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI environment variable is not set');
    process.exit(1);
  }

  const client = new MongoClient(process.env.MONGODB_URI);

  try {
    await client.connect();
    console.log('Connected to MongoDB');

    const db = client.db('gulfcertify');
    const mcqsCollection = db.collection('mcqs');

    // Create unique index on hash to prevent duplicate questions
    console.log('Creating unique index on hash field...');
    await mcqsCollection.createIndex(
      { hash: 1 },
      { unique: true, name: 'hash_unique' }
    );
    console.log('✓ Created unique index on hash');

    // Create compound index for filtering by subject and appearances
    console.log('Creating compound index on subject and appearances...');
    await mcqsCollection.createIndex(
      { subject: 1, 'appearances.year': 1, 'appearances.month': 1 },
      { name: 'subject_appearances' }
    );
    console.log('✓ Created compound index on subject and appearances');

    // Create index on id for lookups
    console.log('Creating index on id field...');
    await mcqsCollection.createIndex(
      { id: 1 },
      { unique: true, name: 'id_unique' }
    );
    console.log('✓ Created unique index on id');

    // Create indexes for ai_ops_logs collection
    const logsCollection = db.collection('ai_ops_logs');
    
    console.log('Creating index on timestamp for logs...');
    await logsCollection.createIndex(
      { timestamp: -1 },
      { name: 'timestamp_desc' }
    );
    console.log('✓ Created index on timestamp');

    console.log('Creating index on action for logs aggregation...');
    await logsCollection.createIndex(
      { action: 1 },
      { name: 'action_asc' }
    );
    console.log('✓ Created index on action');

    // List all indexes
    console.log('\nAll indexes:');
    const indexes = await mcqsCollection.listIndexes().toArray();
    indexes.forEach(index => {
      console.log(`  - ${index.name}: ${JSON.stringify(index.key)}`);
    });

    const logIndexes = await logsCollection.listIndexes().toArray();
    console.log('\nLogs indexes:');
    logIndexes.forEach(index => {
      console.log(`  - ${index.name}: ${JSON.stringify(index.key)}`);
    });

    console.log('\n✅ Index setup complete!');
  } catch (error) {
    console.error('Error setting up indexes:', error);
    process.exit(1);
  } finally {
    await client.close();
  }
}

setupIndexes();
