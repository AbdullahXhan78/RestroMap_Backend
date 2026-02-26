const Contact = require('../models/Contact');
const nodemailer = require('nodemailer');

// Handle Contact Form Submission
exports.submitContactForm = async (req, res) => {
    try {
        const { fullName, email, subject, message } = req.body;

        if (!fullName || !email || !subject || !message) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        // 1. Save to Database
        const newContact = await Contact.create({
            fullName,
            email,
            subject,
            message
        });

        // 2. Try to Send Email
        // Note: You need to set these in your .env file
        if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
            try {
                const transporter = nodemailer.createTransport({
                    service: 'gmail',
                    auth: {
                        user: process.env.EMAIL_USER,
                        pass: process.env.EMAIL_PASS
                    }
                });

                const mailOptions = {
                    from: process.env.EMAIL_USER,
                    to: 'restromap@gmail.com', // Your target email
                    subject: `New Contact Form Inquiry: ${subject}`,
                    html: `
                        <div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
                            <h2 style="color: #ef4444;">New Inquiry from RestroMap</h2>
                            <p><strong>Name:</strong> ${fullName}</p>
                            <p><strong>Email:</strong> ${email}</p>
                            <p><strong>Subject:</strong> ${subject}</p>
                            <div style="background: #f9fafb; padding: 15px; border-radius: 8px; margin-top: 10px;">
                                <p style="margin: 0;"><strong>Message:</strong></p>
                                <p style="color: #374151;">${message}</p>
                            </div>
                            <p style="font-size: 12px; color: #9ca3af; margin-top: 20px;">Submitted on ${new Date().toLocaleString()}</p>
                        </div>
                    `
                };

                await transporter.sendMail(mailOptions);
                console.log('✅ Contact form email sent successfully');
            } catch (mailError) {
                console.error('❌ Mail Sending Error:', mailError.message);
                // We don't fail the request if email fails, as it's saved in DB
            }
        } else {
            console.log('ℹ️ Email credentials not set. Skipping forward email.');
        }

        res.status(201).json({
            success: true,
            message: 'Your message has been received. We will get back to you soon!',
            data: newContact
        });

    } catch (error) {
        console.error('Contact Form Error:', error);
        res.status(500).json({ message: 'Internal server error. Please try again later.' });
    }
};

// Admin can get all messages
exports.getContactMessages = async (req, res) => {
    try {
        const messages = await Contact.find().sort({ createdAt: -1 });
        res.status(200).json(messages);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
