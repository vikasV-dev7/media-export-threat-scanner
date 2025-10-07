import axios from 'axios';

export const uploadFile = async (file) => {
  const form = new FormData();
  form.append('file', file);
  const { data } = await axios.post('/api/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data; // { filename, originalName, path }
};