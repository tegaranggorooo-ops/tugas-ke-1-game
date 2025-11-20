function Pemain(nama, maxHp, energiAwal) {
    let pemain = {};
    
    pemain.nama = nama;
    pemain.maxHp = maxHp;
    pemain.hp = maxHp;
    pemain.energi = energiAwal;
    pemain.maxEnergi = energiAwal;

    pemain.serang = function(musuh) {
        let damage = Math.floor(Math.random() * 10) + 5;
        musuh.terimaDamage(damage);
        return { tipe: 'serang', dmg: damage };
    };

    pemain.skill = function(musuh) {
        if (this.energi < 5) {
            return { tipe: 'gagal', msg: 'Energi tidak cukup!' };
        }
        this.energi -= 5;
        let damage = Math.floor(Math.random() * 15) + 15;
        musuh.terimaDamage(damage);
        return { tipe: 'skill', dmg: damage };
    };

    pemain.makan = function() {
        let pulihEnergi = 4;
        let pulihHp = 10;
        
        this.energi += pulihEnergi;
        this.hp += pulihHp;

        if(this.energi > this.maxEnergi) this.energi = this.maxEnergi;
        if(this.hp > this.maxHp) this.hp = this.maxHp;

        return { tipe: 'makan', pulihE: pulihEnergi, pulihH: pulihHp };
    };

    pemain.terimaDamage = function(damage) {
        this.hp -= damage;
        if (this.hp < 0) this.hp = 0;
    };

    return pemain;
}

let p1 = Pemain('Hero', 100, 10);
let p2 = Pemain('Monster', 120, 10);

let giliranPemain = true;
let gameSelesai = false;

// Fungsi Utama Game
function aksiPemain(aksi) {
    if (!giliranPemain || gameSelesai) return;

    let hasil;
    
    if (aksi === 'serang') {
        hasil = p1.serang(p2);
        tulisLog(`⚔️ ${p1.nama} menyerang ${p2.nama} sebesar ${hasil.dmg} DMG!`);
        efekVisual('card-p2', 'shake');
    } else if (aksi === 'skill') {
        hasil = p1.skill(p2);
        if (hasil.tipe === 'gagal') {
            alert(hasil.msg);
            return;
        }
        tulisLog(`🔥 ${p1.nama} menggunakan Skill Ultimate! ${hasil.dmg} DMG!`);
        efekVisual('card-p2', 'shake');
    } else if (aksi === 'makan') {
        hasil = p1.makan();
        tulisLog(`🍔 ${p1.nama} makan. HP +${hasil.pulihH}, Energi +${hasil.pulihE}.`);
    }

    updateUI();
    cekKemenangan();

    if (!gameSelesai) {
        giliranPemain = false;
        updateStatus("Giliran Musuh...");
        updateUI();
        
        setTimeout(aksiCPU, 1500);
    }
}

function aksiCPU() {
    if (gameSelesai) return;

    let random = Math.random();
    let hasil;

    if (p2.hp < 40 && random < 0.4) {
        hasil = p2.makan();
        tulisLog(`🍔 ${p2.nama} memulihkan diri.`);
    } else if (p2.energi >= 5 && random > 0.5) {
        hasil = p2.skill(p1);
        tulisLog(`🔥 ${p2.nama} membalas dengan Skill! ${hasil.dmg} DMG!`);
        efekVisual('card-p1', 'shake');
    } else {
        hasil = p2.serang(p1);
        tulisLog(`⚔️ ${p2.nama} menyerang balik! ${hasil.dmg} DMG.`);
        efekVisual('card-p1', 'shake');
    }

    updateUI();
    cekKemenangan();

    if (!gameSelesai) {
        giliranPemain = true;
        updateStatus("Giliranmu! Pilih aksi.");
        updateUI();
    }
}

function cekKemenangan() {
    if (p2.hp <= 0) {
        gameSelesai = true;
        tulisLog(`🏆 MENANG! ${p2.nama} telah dikalahkan!`);
        document.getElementById('card-p2').classList.add('loser');
        document.getElementById('card-p1').classList.add('winner');
        updateStatus("🏆 KAMU MENANG!");
        disableControls();
    } else if (p1.hp <= 0) {
        gameSelesai = true;
        tulisLog(`💀 KALAH! ${p1.nama} tumbang...`);
        document.getElementById('card-p1').classList.add('loser');
        document.getElementById('card-p2').classList.add('winner');
        updateStatus("💀 GAME OVER");
        disableControls();
    }
}

function updateUI() {
    document.getElementById('name-p1').innerText = p1.nama;
    document.getElementById('hp-text-p1').innerText = `${p1.hp}/${p1.maxHp}`;
    document.getElementById('en-text-p1').innerText = `${p1.energi}/${p1.maxEnergi}`;
    document.getElementById('bar-hp-p1').style.width = (p1.hp / p1.maxHp * 100) + '%';
    document.getElementById('bar-en-p1').style.width = (p1.energi / p1.maxEnergi * 100) + '%';

    document.getElementById('name-p2').innerText = p2.nama;
    document.getElementById('hp-text-p2').innerText = `${p2.hp}/${p2.maxHp}`;
    document.getElementById('en-text-p2').innerText = `${p2.energi}/${p2.maxEnergi}`;
    document.getElementById('bar-hp-p2').style.width = (p2.hp / p2.maxHp * 100) + '%';
    document.getElementById('bar-en-p2').style.width = (p2.energi / p2.maxEnergi * 100) + '%';

    if(giliranPemain && !gameSelesai) {
        document.getElementById('card-p1').classList.add('active');
        document.getElementById('card-p2').classList.remove('active');
        enableControls();
    } else {
        document.getElementById('card-p1').classList.remove('active');
        document.getElementById('card-p2').classList.add('active');
        disableControls();
    }
}

function tulisLog(pesan) {
    let logBox = document.getElementById('battle-log');
    let newEntry = document.createElement('div');
    newEntry.className = 'log-entry';
    newEntry.innerText = `> ${pesan}`;
    logBox.prepend(newEntry);
}

function updateStatus(msg) {
    document.getElementById('game-status').innerText = msg;
}

function efekVisual(elementId, animationClass) {
    let el = document.getElementById(elementId);
    el.classList.remove(animationClass);
    void el.offsetWidth; // Trigger reflow agar animasi bisa di-ulang
    el.classList.add(animationClass);
}

function disableControls() {
    let btns = document.querySelectorAll('#controls-p1 button');
    btns.forEach(btn => {
        btn.disabled = true;
    });
}

function enableControls() {
    if(gameSelesai) return;
    let btns = document.querySelectorAll('#controls-p1 button');
    btns.forEach(btn => {
        btn.disabled = false;
    });
}

// Inisialisasi Game Saat Halaman Siap
document.addEventListener('DOMContentLoaded', () => {
    updateUI();
    tulisLog("Sistem Online. Pertarungan Dimulai!");
});