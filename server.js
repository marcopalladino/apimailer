const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Configura il trasportatore SMTP (Hostinger)
const transporter = nodemailer.createTransport({
  host: 'smtp.hostinger.com',
  port: 465,
  secure: true, // SSL
  auth: {
    user: 'info@rebalance-experience.fun',
    pass: 'Rebalance2026!'
  }
});

// POST /api/prenotazione - riceve i dati del modulo contatti e invia email
app.post('/api/prenotazione', async (req, res) => {
  const { nome, email, telefono, evento, data, persone, messaggio } = req.body;

  // Validazione base
  if (!nome || !email || !evento || !data || !persone) {
    return res.status(400).json({ errore: 'Campi obbligatori: nome, email, evento, data, persone' });
  }

  const corpoEmail = `
Nuova Prenotazione Evento
=========================
Nome:      ${nome}
Email:     ${email}
Telefono:  ${telefono || 'Non specificato'}
Evento:    ${evento}
Data:      ${data}
Persone:   ${persone}
Messaggio: ${messaggio || 'Nessuno'}
  `.trim();

  try {
    const info = await transporter.sendMail({
      from: `"Prenotazioni Rebalance" <info@rebalance-experience.fun>`,
      to: 'info@rebalance-experience.fun',
      subject: `Prenotazione: ${evento} - ${data} (${persone} persone)`,
      text: corpoEmail
    });

    console.log('Email inviata:', info.messageId);
    // Se usi Ethereal puoi vedere l'anteprima:
    console.log('Anteprima:', nodemailer.getTestMessageUrl(info));

    res.json({ successo: true, messaggio: 'Prenotazione inviata con successo!' });
  } catch (err) {
    console.error('Errore invio email:', err);
    res.status(500).json({ errore: 'Errore nell\'invio della email' });
  }
});

app.listen(PORT, () => {
  console.log(`Server avviato su http://localhost:${PORT}`);
});
