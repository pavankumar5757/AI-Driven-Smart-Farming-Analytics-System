 async function postJSON(url, data) {
   const res = await fetch(url, {
     method: 'POST',
     headers: { 'Content-Type': 'application/json' },
     body: JSON.stringify(data)
   });
   return res.json();
 }

 function serializeForm(form) {
   const data = {};
   new FormData(form).forEach((v, k) => { data[k] = v; });
   return data;
 }

 function showToast(message, color='primary') {
   const div = document.createElement('div');
   div.className = `alert alert-${color} position-fixed top-0 end-0 m-3 shadow`;
   div.style.zIndex = 1080;
   div.innerHTML = message;
   document.body.appendChild(div);
   setTimeout(()=>div.remove(), 3000);
 }

 document.addEventListener('DOMContentLoaded', () => {
   const themeBtn = document.getElementById('themeToggle');
   if (themeBtn) {
     themeBtn.addEventListener('click', () => {
       const isDark = document.documentElement.classList.toggle('dark');
       const label = themeBtn.querySelector('span');
       if (label) label.textContent = isDark ? 'Light' : 'Dark';
     });
   }

   const cropForm = document.getElementById('cropYieldForm');
   if (cropForm) {
     cropForm.addEventListener('submit', async (e) => {
       e.preventDefault();
       const submitBtn = cropForm.querySelector('button[type="submit"]');
       submitBtn.disabled = true; submitBtn.innerText = 'Predicting...';
       try {
         const payload = serializeForm(cropForm);
         payload.temperature = parseFloat(payload.temperature);
         payload.humidity = parseFloat(payload.humidity);
         payload.rainfall = parseFloat(payload.rainfall);
         payload.fertilizer_amount = parseFloat(payload.fertilizer_amount);
         payload.irrigation_frequency = parseFloat(payload.irrigation_frequency);
         const result = await postJSON('/api/predict/crop-yield', payload);
         const el = document.getElementById('cropYieldResult');
         el.innerHTML = `<div class="alert alert-success">Predicted yield: <strong>${result.predicted_yield}</strong> t/ha (confidence ${Math.round(result.confidence_score*100)}%)<br/>${(result.recommendations||[]).join('<br/>')}</div>`;
         if (result.predicted_yield) { drawCropYieldCharts(result, payload); }
         showToast('Crop yield prediction complete', 'success');
       } catch (err) {
         showToast('Failed to predict crop yield', 'danger');
       } finally {
         submitBtn.disabled = false; submitBtn.innerText = 'Predict Yield';
       }
     });
   }

   const soilForm = document.getElementById('soilHealthForm');
   if (soilForm) {
     soilForm.addEventListener('submit', async (e) => {
       e.preventDefault();
       const submitBtn = soilForm.querySelector('button[type="submit"]');
       submitBtn.disabled = true; submitBtn.innerText = 'Analyzing...';
       try {
         const payload = serializeForm(soilForm);
         ['pH','nitrogen','phosphorus','potassium','organic_matter','moisture'].forEach(k=>payload[k]=parseFloat(payload[k]));
         const result = await postJSON('/api/analyze/soil-health', payload);
         const el = document.getElementById('soilHealthResult');
         el.innerHTML = `<div class="alert alert-primary">Health score: <strong>${result.health_score}</strong> / 100<br/>Status: ${result.nutrient_status}<br/>${(result.fertilizer_recommendations||[]).join('<br/>')}</div>`;
         drawSoilCharts(result, payload);
         showToast('Soil analysis complete', 'primary');
       } catch (err) {
         showToast('Failed to analyze soil', 'danger');
       } finally {
         submitBtn.disabled = false; submitBtn.innerText = 'Analyze Soil';
       }
     });
   }
});
