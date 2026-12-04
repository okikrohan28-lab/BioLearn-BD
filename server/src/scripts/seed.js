const mongoose = require('mongoose');
const env = require('../config/env');
const Admin = require('../models/Admin');
const Paper = require('../models/Paper');
const Chapter = require('../models/Chapter');
const Topic = require('../models/Topic');
const Subtopic = require('../models/Subtopic');

const seedDatabase = async () => {
  try {
    // 1. Seed Administrator if not exists
    const adminEmail = 'admin@biolearnbd.com';
    let admin = await Admin.findOne({ email: adminEmail });
    if (!admin) {
      const password_hash = await Admin.hashPassword('Admin@123456');
      admin = await Admin.create({
        name: 'System Administrator',
        email: adminEmail,
        role: 'admin',
        password_hash,
      });
      console.log(`✅ Default admin created: ${adminEmail} / Admin@123456`);
    } else {
      if (admin.role !== 'admin') {
        admin.role = 'admin';
        await admin.save();
      }
      console.log(`ℹ️ Admin already exists: ${adminEmail}`);
    }

    // 2. Check if papers already exist
    const paperCount = await Paper.countDocuments();
    if (paperCount === 0) {
      console.log('Seeding initial Biology syllabus...');

      // Paper 1: Botany
      const paper1 = await Paper.create({
        title: 'Biology 1st Paper (Botany)',
        subject: 'Biology',
        access_level: 'free',
        status: 'published',
        description: 'HSC Biology First Paper covering Plant Biology and Cytology.',
      });

      // Paper 1 Chapters
      const ch1_1 = await Chapter.create({
        paper_id: paper1._id,
        chapter_no: 1,
        title: 'Cell and Its Structure (কোষ ও এর গঠন)',
        description: 'Study of cellular components, organelles, and functions.',
        status: 'published',
      });

      const ch1_2 = await Chapter.create({
        paper_id: paper1._id,
        chapter_no: 2,
        title: 'Cell Division (কোষ বিভাজন)',
        description: 'Mitosis, Meiosis and their biological significance.',
        status: 'published',
      });

      // Paper 1 Topics
      const [top1_1] = await Topic.create([
        {
          chapter_id: ch1_1._id,
          topic_no: 1,
          title: 'Cell Wall and Plasma Membrane (কোষ প্রাচীর ও প্লাজমা মেমব্রেন)',
          description: 'Structure of Fluid Mosaic Model and cell wall composition.',
          status: 'published',
        },
        {
          chapter_id: ch1_1._id,
          topic_no: 2,
          title: 'Nucleus and Chromosome (নিউক্লিয়াস ও ক্রোমোজোম)',
          description: 'Detailed morphology of the nucleus and nuclear material.',
          status: 'published',
        },
        {
          chapter_id: ch1_2._id,
          topic_no: 1,
          title: 'Stages of Mitosis (মাইটোসিস বিভাজনের পর্যায়সমূহ)',
          description: 'Prophase, Metaphase, Anaphase, Telophase.',
          status: 'published',
        },
      ]);

      // Subtopics for Botany Chapter 1 Topic 1
      await Subtopic.create([
        {
          topic_id: top1_1._id,
          subtopic_no: 1,
          title: 'The Plant Cell Wall',
          description: 'Middle lamella, primary cell wall, secondary cell wall, and chemical composition.',
          status: 'published',
        },
        {
          topic_id: top1_1._id,
          subtopic_no: 2,
          title: 'The Plasma Membrane and Fluid Mosaic',
          description: 'Phospholipid bilayer, membrane proteins, and the Fluid Mosaic Model by Singer & Nicolson.',
          status: 'published',
        },
      ]);

      // Paper 2: Zoology
      const paper2 = await Paper.create({
        title: 'Biology 2nd Paper (Zoology)',
        subject: 'Biology',
        access_level: 'free',
        status: 'published',
        description: 'HSC Biology Second Paper covering Animal Diversity and Human Physiology.',
      });

      // Paper 2 Chapters
      const ch2_1 = await Chapter.create({
        paper_id: paper2._id,
        chapter_no: 1,
        title: 'Animal Diversity and Classification (প্রাণীর বিভিন্নতা ও শ্রেণিবিন্যাস)',
        description: 'Phyla of Kingdom Animalia and taxonomic criteria.',
        status: 'published',
      });

      await Topic.create([
        {
          chapter_id: ch2_1._id,
          topic_no: 1,
          title: 'Major Phyla of Non-Chordates (নন-কর্ডাটার প্রধান পর্বসমূহ)',
          description: 'Porifera, Cnidaria, Platyhelminthes, etc.',
          status: 'published',
        },
        {
          chapter_id: ch2_1._id,
          topic_no: 2,
          title: 'Phylum Chordata (কর্ডাটা পর্ব)',
          description: 'Diagnostic characteristics and subphyla.',
          status: 'published',
        },
      ]);

      console.log('✅ Biology syllabus seeded successfully!');
    }

    // Ensure Botany Chapter 1 has Topic 1 (Cell Wall and Plasma Membrane) with Subtopics 1 & 2, and Topic 2 (Nucleus and Chromosome)
    const botanyPaper = await Paper.findOne({ title: /botany|1st/i });
    if (botanyPaper) {
      const ch1 = await Chapter.findOne({ paper_id: botanyPaper._id, chapter_no: 1 });
      if (ch1) {
        let topic1 = await Topic.findOne({ chapter_id: ch1._id, topic_no: 1 });
        if (!topic1) {
          topic1 = await Topic.create({
            chapter_id: ch1._id,
            topic_no: 1,
            title: 'Cell Wall and Plasma Membrane',
            description: 'Structure of Fluid Mosaic Model and cell wall composition.',
            status: 'published',
          });
        }
        const existingSubtopics = await Subtopic.countDocuments({ topic_id: topic1._id });
        if (existingSubtopics === 0) {
          await Subtopic.create([
            {
              topic_id: topic1._id,
              subtopic_no: 1,
              title: 'The Plant Cell Wall',
              description: 'Middle lamella, primary cell wall, secondary cell wall, and chemical composition.',
              status: 'published',
            },
            {
              topic_id: topic1._id,
              subtopic_no: 2,
              title: 'The Plasma Membrane and Fluid Mosaic',
              description: 'Phospholipid bilayer, membrane proteins, and the Fluid Mosaic Model by Singer & Nicolson.',
              status: 'published',
            },
          ]);
        }
        const topic2 = await Topic.findOne({ chapter_id: ch1._id, topic_no: 2 });
        if (!topic2) {
          await Topic.create({
            chapter_id: ch1._id,
            topic_no: 2,
            title: 'Nucleus and Chromosome',
            description: 'Detailed morphology of the nucleus and nuclear material.',
            status: 'published',
          });
        }
      }
    }
  } catch (error) {
    console.error('Seeding error:', error.message);
  }
};

// If run directly from CLI (npm run seed)
if (require.main === module) {
  (async () => {
    try {
      if (!env.MONGODB_URI) {
        console.error('MONGODB_URI not found.');
        process.exit(1);
      }
      await mongoose.connect(env.MONGODB_URI);
      console.log('Connected to MongoDB Atlas for manual seeding.');
      await seedDatabase();
      console.log('Manual seeding completed.');
      process.exit(0);
    } catch (err) {
      console.error('Manual seed failed:', err.message);
      process.exit(1);
    }
  })();
}

module.exports = seedDatabase;
