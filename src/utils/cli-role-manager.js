// 🔒 src/utils/cli-role-manager.js
require('dotenv').config();
const axios = require('axios').default;
const inquirer = require('inquirer');

const BASE_URL = process.env.API_BASE_URL || 'http://localhost:3000';
const API_TOKEN = process.env.CLI_API_TOKEN; // 🔐 Sicherer Token aus .env

const client = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Authorization': `Bearer ${API_TOKEN}`
  }
});

async function fetchUsers() {
  try {
    const res = await client.get('/api/admin/users');
    const users = res.data;

    if (!Array.isArray(users) || users.length === 0) {
      throw new Error('Keine Nutzer gefunden oder falsches Format.');
    }

    return users.map(u => ({
      id: u.id,
      name: u.name,
      email: u.email
    }));
  } catch (err) {
    console.error('❌ Fehler beim Laden der Benutzer:', err.response?.data || err.message);
    process.exit(1);
  }
}

async function fetchRoles() {
  try {
    const res = await client.get('/api/admin/roles');
    const roles = res.data;

    if (!Array.isArray(roles) || roles.length === 0) {
      throw new Error('Keine Rollen gefunden.');
    }

    return roles.map(r => ({
      name: r.name,
      value: r.id
    }));
  } catch (err) {
    console.error('❌ Fehler beim Laden der Rollen:', err.response?.data || err.message);
    process.exit(1);
  }
}

async function main() {
  const users = await fetchUsers();
  const roles = await fetchRoles();

  const { selectedUserId } = await inquirer.prompt([
    {
      type: 'list',
      name: 'selectedUserId',
      message: '👤 Wähle einen Benutzer:',
      choices: users.map(u => ({
        name: `${u.name} (ID: ${u.id})`,
        value: u.id
      }))
    }
  ]);

  const { selectedRoleId } = await inquirer.prompt([
    {
      type: 'list',
      name: 'selectedRoleId',
      message: '🛡️ Wähle eine neue Rolle:',
      choices: roles
    }
  ]);

  try {
    console.log('🔄 Rolle ändern...');
    await client.post('/api/admin/change-role', {
      user_id: selectedUserId,
      new_role: selectedRoleId
    });
    console.log('✅ Rolle erfolgreich geändert!');
  } catch (err) {
    console.error('❌ Fehler beim Rollenwechsel:', err.response?.data || err.message);
  }
}

main();
