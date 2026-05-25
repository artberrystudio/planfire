import { createClient } from '@supabase/supabase-js';

function getConfig() {
  return {
    url: localStorage.getItem('planfire_sb_url') || '',
    key: localStorage.getItem('planfire_sb_key') || '',
    userId: localStorage.getItem('planfire_user_id') || generateUserId(),
  };
}

function generateUserId() {
  const id = 'user_' + crypto.randomUUID().slice(0, 8);
  localStorage.setItem('planfire_user_id', id);
  return id;
}

function getClient() {
  const { url, key } = getConfig();
  if (!url || !key) return null;
  return createClient(url, key);
}

export function isConfigured() {
  const { url, key } = getConfig();
  return !!(url && key);
}

export function getUserId() {
  return getConfig().userId;
}

/** Supabase에 아이디어 전체 저장 */
export async function syncToServer(ideas) {
  const client = getClient();
  if (!client) throw new Error('Supabase 설정이 필요합니다.');
  const { userId } = getConfig();

  const { error } = await client
    .from('planfire_data')
    .upsert({ user_id: userId, ideas: ideas, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });

  if (error) throw new Error(error.message);
  return true;
}

/** Supabase에서 아이디어 불러오기 */
export async function loadFromServer() {
  const client = getClient();
  if (!client) throw new Error('Supabase 설정이 필요합니다.');
  const { userId } = getConfig();

  const { data, error } = await client
    .from('planfire_data')
    .select('ideas')
    .eq('user_id', userId)
    .single();

  if (error && error.code !== 'PGRST116') throw new Error(error.message);
  return data?.ideas || [];
}

/** 설정 저장 */
export function saveSupabaseConfig(url, key) {
  localStorage.setItem('planfire_sb_url', url);
  localStorage.setItem('planfire_sb_key', key);
}

/** 연결 테스트 */
export async function testConnection(url, key) {
  const client = createClient(url, key);
  const { error } = await client.from('planfire_data').select('user_id').limit(1);
  if (error && error.code !== 'PGRST116') throw new Error(error.message);
  return true;
}
