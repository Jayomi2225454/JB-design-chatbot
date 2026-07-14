import express from 'express';
import cors from 'cors';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Initialize Supabase Client
const supabaseUrl = process.env.SUPABASE_URL || 'https://ewzekndywfuuoubltzam.supabase.co';
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV3emVrbmR5d2Z1dW91Ymx0emFtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM5NTcyNjcsImV4cCI6MjA5OTUzMzI2N30.qnbqx5w-u_78tWOp919-XCGoXyusr0RRTO_rk2hKPPs';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

// API: Insert lead
app.post('/api/leads', async (req, res) => {
  try {
    const payload = req.body;
    if (!payload.name || !payload.mobile) {
      return res.status(400).json({ error: 'Name and mobile number are required.' });
    }

    const { data, error } = await supabase
      .from('leads')
      .insert([
        {
          name: payload.name,
          mobile: payload.mobile,
          city: payload.city || 'N/A',
          pincode: payload.pincode || 'N/A',
          property_type: payload.property_type || 'N/A',
          property_status: payload.property_status || 'N/A',
          property_size: payload.property_size || 'N/A',
          bedrooms: payload.bedrooms || 'N/A',
          services: payload.services || 'N/A',
          budget: payload.budget || 'N/A',
          timeline: payload.timeline || 'N/A',
          inspiration: payload.inspiration || 'None',
          site_visit: payload.site_visit || 'N/A',
          meeting_mode: payload.meeting_mode || 'N/A',
          meeting_date: payload.meeting_date || 'N/A',
          notes: payload.notes || 'No additional insights added',
          timestamp: new Date().toISOString()
        }
      ])
      .select();

    if (error) {
      console.error('Supabase Insert Error:', error);
      return res.status(500).json({ error: error.message });
    }
    return res.status(201).json({ success: true, lead: (data && data.length > 0) ? data[0] : null });
  } catch (err) {
    console.error('Server Error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// API: Get leads
app.get('/api/leads', async (req, res) => {
  try {
    const adminPasscode = req.headers['x-admin-passcode'] || req.query.passcode;
    if (!adminPasscode || adminPasscode.trim() !== 'jbdesign@chatbot') {
      return res.status(401).json({ error: 'Unauthorized: Access passcode invalid.' });
    }

    const { data, error } = await supabase
      .from('leads')
      .select('*')
      .order('timestamp', { ascending: false });

    if (error) {
      console.error('Supabase Fetch Error:', error);
      return res.status(500).json({ error: error.message });
    }
    return res.json(data || []);
  } catch (err) {
    console.error('Server Error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// API: Delete a lead
app.delete('/api/leads/:id', async (req, res) => {
  try {
    const adminPasscode = req.headers['x-admin-passcode'] || req.query.passcode;
    if (!adminPasscode || adminPasscode.trim() !== 'jbdesign@chatbot') {
      return res.status(401).json({ error: 'Unauthorized: Access passcode invalid.' });
    }

    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ error: 'Lead ID is required.' });
    }

    const { data, error } = await supabase
      .from('leads')
      .delete()
      .eq('id', id)
      .select();

    if (error) {
      console.error('Supabase Delete Error:', error);
      return res.status(500).json({ error: error.message });
    }
    return res.json({ success: true, message: 'Lead deleted successfully', data });
  } catch (err) {
    console.error('Server Error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default app;
