<template>
  <div class="container" style="max-width: 400px; margin-top: 100px;">
    <div class="card">
      <h2 style="text-align: center;">System Login</h2>
      <div class="form-group">
        <label>Email Address</label>
        <input v-model="form.email" type="email" class="input-field" placeholder="email@example.com" />
      </div>
      <div class="form-group">
        <label>Password</label>
        <input v-model="form.password" type="password" class="input-field" placeholder="••••••••" />
      </div>
      
      <button class="btn-primary" @click="handleLogin(false)" style="margin-bottom: 10px;">Login as Employee</button>
      <button class="btn-primary" @click="handleLogin(true)" style="background: #27ae60;">Login as Admin</button>
      
      <p v-if="error" style="color: red; text-align: center; margin-top: 10px;">{{ error }}</p>
    </div>
  </div>
</template>

<script setup>
import axios from 'axios';
const form = reactive({ email: '', password: '' });
const error = ref('');
const router = useRouter();

const handleLogin = async (isAdmin) => {
  try {
    const res = await axios.post('http://localhost:5000/api/login', {
      email: form.email,
      password: form.password,
      admin: isAdmin
    });
    
    localStorage.setItem('token', res.data.token);
    localStorage.setItem('role', res.data.role);
    
    if (res.data.role === 'admin') router.push('/admin');
    else router.push('/employee');
  } catch (err) {
    error.value = err.response?.data?.message || 'Invalid Credentials';
  }
};
</script>