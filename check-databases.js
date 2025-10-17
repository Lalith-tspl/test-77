import { PrismaClient } from '@prisma/client';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

// Supabase client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function checkDatabases() {
  console.log('🔍 CHECKING BOTH DATABASES...\n');
  
  try {
    // Check Neon (via Prisma)
    console.log('📊 NEON DATABASE (via Prisma):');
    console.log('Database URL:', process.env.DATABASE_URL.slice(0, 50) + '...');
    
    const neonUsers = await prisma.user.count();
    const neonBaseDocuments = await prisma.baseDocument.count();
    const neonPresentations = await prisma.presentation.count();
    
    console.log(`✅ Users: ${neonUsers}`);
    console.log(`✅ Base Documents: ${neonBaseDocuments}`);
    console.log(`✅ Presentations: ${neonPresentations}`);
    
    // Get sample presentations from Neon
    const neonSamplePresentations = await prisma.baseDocument.findMany({
      where: { type: 'PRESENTATION' },
      include: { presentation: true },
      take: 3,
      orderBy: { createdAt: 'desc' }
    });
    
    console.log('\n🔢 Latest Presentations in Neon:');
    neonSamplePresentations.forEach((doc, i) => {
      console.log(`${i + 1}. "${doc.title}" - ${new Date(doc.createdAt).toLocaleDateString()}`);
    });
    
  } catch (error) {
    console.error('❌ Neon Database Error:', error.message);
  }
  
  try {
    // Check Supabase
    console.log('\n\n📊 SUPABASE DATABASE:');
    console.log('Supabase URL:', supabaseUrl);
    
    const { data: supabasePresentations, error: supabaseError, count } = await supabase
      .from('presentations')
      .select('*', { count: 'exact' })
      .limit(3)
      .order('created_at', { ascending: false });
    
    if (supabaseError) {
      console.error('❌ Supabase Error:', supabaseError.message);
    } else {
      console.log(`✅ Presentations in Supabase: ${count || 0}`);
      
      if (supabasePresentations && supabasePresentations.length > 0) {
        console.log('\n🔢 Latest Presentations in Supabase:');
        supabasePresentations.forEach((pres, i) => {
          console.log(`${i + 1}. "${pres.title}" - ${new Date(pres.created_at).toLocaleDateString()}`);
        });
      } else {
        console.log('📝 No presentations found in Supabase');
      }
    }
    
  } catch (error) {
    console.error('❌ Supabase Database Error:', error.message);
  }
  
  console.log('\n\n🔍 DATABASE SUMMARY:');
  console.log('=====================');
  console.log('PRIMARY DATABASE: Neon PostgreSQL (via Prisma)');
  console.log('SECONDARY SYNC: Supabase (via direct API calls)');
  console.log('DATA FLOW: App → Neon (main) + Supabase (backup/sync)');
  
  await prisma.$disconnect();
}

checkDatabases().catch(console.error);