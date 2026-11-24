from flask import Flask, render_template, request, jsonify
import sqlite3
import os

app = Flask(__name__)
DATABASE = os.path.join(os.path.dirname(__file__), 'battery_alarm.db')

def get_db_connection():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    with get_db_connection() as conn:
        conn.execute('''
            CREATE TABLE IF NOT EXISTS settings (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                threshold_10 INTEGER DEFAULT 10,
                threshold_20 INTEGER DEFAULT 20,
                threshold_30 INTEGER DEFAULT 30
            )
        ''')
        # Default settings if not exists
        if not conn.execute('SELECT * FROM settings WHERE id = 1').fetchone():
            conn.execute('INSERT INTO settings (id, threshold_10, threshold_20, threshold_30) VALUES (1, 10, 20, 30)')
        conn.commit()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/settings', methods=['GET'])
def get_settings():
    conn = get_db_connection()
    settings = conn.execute('SELECT threshold_10, threshold_20, threshold_30 FROM settings WHERE id = 1').fetchone()
    conn.close()
    return jsonify({
        'threshold_10': settings['threshold_10'],
        'threshold_20': settings['threshold_20'],
        'threshold_30': settings['threshold_30']
    })

@app.route('/api/settings', methods=['POST'])
def update_settings():
    data = request.json
    try:
        conn = get_db_connection()
        conn.execute('''
            UPDATE settings 
            SET threshold_10 = ?, threshold_20 = ?, threshold_30 = ?
            WHERE id = 1
        ''', (data['threshold_10'], data['threshold_20'], data['threshold_30']))
        conn.commit()
        conn.close()
        return jsonify({'status': 'success'})
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 400

if __name__ == '__main__':
    init_db()
    app.run(debug=True, host='0.0.0.0', port=5000)
