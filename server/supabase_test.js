const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('ERROR: SUPABASE_URL or SUPABASE_ANON_KEY is not defined in environment variables.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function runTest() {
  console.log('Testing connection to Supabase at:', supabaseUrl);
  
  // 1. Test Select query (Check if table exists)
  console.log('Step 1: Checking leads table status...');
  const { data: initialData, error: selectError } = await supabase
    .from('leads')
    .select('id')
    .limit(1);
    
  if (selectError) {
    console.error('❌ Table select check failed:', selectError.message);
    console.error('Make sure you have run the supabase_schema.sql script in your Supabase SQL Editor.');
    process.exit(1);
  }
  console.log('✅ Leads table is accessible! Found', initialData.length, 'records.');

  // 2. Test Insert query
  console.log('Step 2: Inserting a temporary test lead...');
  const testPayload = {
    name: 'Supabase Validation Test',
    mobile: '9999999999',
    city: 'Ahmedabad',
    pincode: 'Ahmedabad (380001)',
    property_type: 'Apartment',
    property_status: 'New Property',
    property_size: '1000–1500 sq ft',
    bedrooms: '3 BHK',
    services: 'Complete Interior Design',
    budget: '₹10–20 Lakhs',
    timeline: 'Immediately',
    inspiration: 'None',
    site_visit: 'No, let\'s connect online/office',
    meeting_mode: 'Phone Call',
    meeting_date: '15/07/2026',
    notes: 'Temporary test lead for database validation.',
    timestamp: new Date().toISOString()
  };

  const { data: insertedData, error: insertError } = await supabase
    .from('leads')
    .insert([testPayload])
    .select();

  if (insertError) {
    console.error('❌ Data insert failed:', insertError.message);
    process.exit(1);
  }
  
  const createdLead = insertedData[0];
  console.log('✅ Lead inserted successfully! Created ID:', createdLead.id);

  // 3. Test Delete query (Clean up test lead)
  console.log('Step 3: Cleaning up and deleting the test lead...');
  const { error: deleteError } = await supabase
    .from('leads')
    .delete()
    .eq('id', createdLead.id);

  if (deleteError) {
    console.error('❌ Lead deletion clean up failed:', deleteError.message);
    process.exit(1);
  }

  console.log('✅ Clean up complete! Temporary test entry deleted.');
  console.log('\n⭐ DATABASE CONNECTION AND OPERATION CHECKS PASSED SUCCESSFULLY! ⭐');
}

runTest().catch(err => {
  console.error('Unhandled script error:', err);
  process.exit(1);
});
