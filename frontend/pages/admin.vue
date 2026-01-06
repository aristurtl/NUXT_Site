<template>
  <div>
    <nav class="nav-bar">
      <div class="nav-content">
        <span class="logo">Admin Dashboard</span>
        <button @click="logout" class="btn-logout">Logout</button>
      </div>
    </nav>

    <div class="container">
      <div class="card add-user-section">
        <h3>Create New Employee Account</h3>
        <p class="subtitle">Enter credentials to allow a new employee to log in.</p>
        
        <div class="admin-flex-form">
          <div class="form-group">
            <label>Email Address</label>
            <input v-model="newUser.email" type="email" class="input-field" placeholder="employee@company.com" />
          </div>
          <div class="form-group">
            <label>Initial Password</label>
            <input v-model="newUser.password" type="password" class="input-field" placeholder="******" />
          </div>
          <div class="form-group">
            <button @click="addUser" class="btn-primary btn-inline">Add User</button>
          </div>
        </div>
      </div>

      <div class="card">
        <h3>Registered Employee Records</h3>
        <div class="table-container">
          <table v-if="employees.length > 0">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Location</th>
                <th>Designation</th>
                <th>Documents</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="emp in employees" :key="emp.email">
                <td>{{ emp.name || 'N/A' }}</td>
                <td>{{ emp.email }}</td>
                <td>{{ emp.phone || '-' }}</td>
                <td>{{ emp.location || '-' }}</td>
                <td><span class="badge">{{ emp.designation || 'Not Set' }}</span></td>
                <td>
                  <div class="doc-links">
                    <a v-if="emp.aadhaar_file" :href="`http://localhost:5000/uploads/${emp.aadhaar_file}`" target="_blank" class="file-link">Aadhaar</a>
                    <a v-if="emp.pan_file" :href="`http://localhost:5000/uploads/${emp.pan_file}`" target="_blank" class="file-link">PAN</a>
                    <span v-if="!emp.aadhaar_file && !emp.pan_file">No Files</span>
                  </div>
                </td>
                <td>
                  <button @click="deleteEmp(emp.email)" class="btn-delete">Delete</button>
                </td>
              </tr>
            </tbody>
          </table>
          <div v-else class="no-data">No employee records found.</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import axios from 'axios';
const router = useRouter();

const employees = ref([]);
const newUser = reactive({ email: '', password: '' });

const loadData = async () => {
  const token = localStorage.getItem('token');
  try {
    const res = await axios.get('http://localhost:5000/api/admin/employees', {
      headers: { Authorization: `Bearer ${token}` }
    });
    employees.value = res.data;
  } catch (err) {
    if (err.response?.status === 403) {
      alert("Access Denied.");
      router.push('/login');
    }
  }
};

const addUser = async () => {
  if (!newUser.email || !newUser.password) return alert("Fill all fields");
  try {
    const token = localStorage.getItem('token');
    const res = await axios.post('http://localhost:5000/api/admin/add-user', newUser, {
      headers: { Authorization: `Bearer ${token}` }
    });
    alert(res.data.message);
    newUser.email = ''; newUser.password = '';
    loadData();
  } catch (err) {
    alert(err.response?.data?.message || "Error");
  }
};

const deleteEmp = async (email) => {
  if (!confirm(`Delete ${email}?`)) return;
  try {
    const token = localStorage.getItem('token');
    await axios.delete(`http://localhost:5000/api/admin/employee/${email}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    loadData();
  } catch (err) {
    alert("Delete failed");
  }
};

const logout = () => {
  localStorage.clear();
  router.push('/login');
};

onMounted(loadData);
</script>