<template>
  <div>
    <nav class="nav-bar">
      <div class="nav-content">
        <span class="logo">Employee Portal</span>
        <button @click="logout" class="btn-logout">Logout</button>
      </div>
    </nav>

    <div class="container">
      <div class="card">
        <h3>Employee Details Form</h3>
        <p class="subtitle">Please ensure all fields are filled and documents are uploaded.</p>
        
        <form @submit.prevent="submitProfile">
          
          <div class="form-group">
            <label>Full Name *</label>
            <input v-model="profile.name" type="text" class="input-field" placeholder="Enter your full name" />
          </div>

          <div class="form-group">
            <label>Phone Number * (10 Digits)</label>
            <input v-model="profile.phone" type="text" class="input-field" placeholder="9876543210" maxlength="10" />
          </div>

          <div class="form-group">
            <label>Location *</label>
            <input v-model="profile.location" type="text" class="input-field" placeholder="e.g. Matunga" />
          </div>

          <div class="form-group">
            <label>Designation *</label>
            <select v-model="profile.designation" class="input-field">
              <option value="" disabled>Select Designation</option>
              <option value="Fullstack Developer">Fullstack Developer</option>
              <option value="AI/ML Engineer">AI/ML Engineer</option>
              <option value="Nuxt Developer">Nuxt Developer</option>
              <option value="Backend Specialist">Backend Specialist</option>
              <option value="UI/UX Designer">UI/UX Designer</option>
            </select>
          </div>

          <div class="form-group">
            <label>Aadhaar Card *</label>
            <input type="file" @change="e => onFileChange(e, 'aadhaar')" accept=".pdf,image/*" />
            <a v-if="existingFiles.aadhaar" :href="`http://localhost:5000/uploads/${existingFiles.aadhaar}`" target="_blank" class="file-link">View Current Aadhaar</a>
            <p v-else class="status-error">Required: Please upload Aadhaar</p>
          </div>

          <div class="form-group">
            <label>PAN Card *</label>
            <input type="file" @change="e => onFileChange(e, 'pan')" accept=".pdf,image/*" />
            <a v-if="existingFiles.pan" :href="`http://localhost:5000/uploads/${existingFiles.pan}`" target="_blank" class="file-link">View Current PAN</a>
            <p v-else class="status-error">Required: Please upload PAN</p>
          </div>

          <button type="submit" class="btn-primary">Save Profile</button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import axios from 'axios';
const router = useRouter();

const profile = reactive({ name: '', designation: '', phone: '', location: '' });
const existingFiles = reactive({ aadhaar: '', pan: '' });
const files = reactive({ aadhaar: null, pan: null });

const fetchProfile = async () => {
  const token = localStorage.getItem('token');
  if (!token) return router.push('/login');
  
  try {
    const res = await axios.get('http://localhost:5000/api/employee/me', {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.data) {
      profile.name = res.data.name || '';
      profile.designation = res.data.designation || '';
      profile.phone = res.data.phone || '';
      profile.location = res.data.location || '';
      existingFiles.aadhaar = res.data.aadhaar_file || '';
      existingFiles.pan = res.data.pan_file || '';
    }
  } catch (e) { console.log("New User Profile setup"); }
};

const onFileChange = (e, type) => { files[type] = e.target.files[0]; };

const submitProfile = async () => {
  if (!profile.name || !profile.phone || !profile.location || !profile.designation) {
    alert("Error: All fields (Name, Phone, Location, Designation) are mandatory.");
    return;
  }

  const phoneRegex = /^[0-9]{10}$/;
  if (!phoneRegex.test(profile.phone)) {
    alert("Error: Phone number must be exactly 10 digits.");
    return;
  }

  
  const isAadhaarMissing = !existingFiles.aadhaar && !files.aadhaar;
  const isPanMissing = !existingFiles.pan && !files.pan;

  if (isAadhaarMissing || isPanMissing) {
    alert("Error: Please upload both Aadhaar and PAN documents to proceed.");
    return;
  }

  // Prepare Data
  const formData = new FormData();
  formData.append('name', profile.name);
  formData.append('designation', profile.designation);
  formData.append('phone', profile.phone);
  formData.append('location', profile.location);
  if (files.aadhaar) formData.append('aadhaar', files.aadhaar);
  if (files.pan) formData.append('pan', files.pan);

  const token = localStorage.getItem('token');
  try {
    await axios.post('http://localhost:5000/api/employee', formData, {
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }
    });
    alert("Profile Saved Successfully!");
    fetchProfile(); 
  } catch (err) { 
    alert(err.response?.data?.message || "Error saving data"); 
  }
};

const logout = () => { localStorage.clear(); router.push('/login'); };
onMounted(fetchProfile);
</script>

<style scoped>
.status-error {
  color: #e74c3c;
  font-size: 0.8rem;
  margin-top: 5px;
  font-weight: bold;
}
</style>