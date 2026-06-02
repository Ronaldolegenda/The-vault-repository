const URL = "https://teachablemachine.withgoogle.com/models/S_-fbzAuc/";

let model, webcam;
let maxPredictions;
let unlocked = false;

async function init() {
    try {
        const modelURL = URL + "model.json";
        const metadataURL = URL + "metadata.json";

        model = await tmImage.load(modelURL, metadataURL);
        maxPredictions = model.getTotalClasses();

        webcam = new tmImage.Webcam(350, 350, true);
        await webcam.setup();
        await webcam.play();

        window.requestAnimationFrame(loop);

        const container = document.getElementById("webcam-container");
        container.innerHTML = "";
        container.appendChild(webcam.canvas);

        const labelContainer = document.getElementById("label-container");
        labelContainer.innerHTML = "";

        for (let i = 0; i < maxPredictions; i++) {
            labelContainer.appendChild(document.createElement("div"));
        }

    } catch (err) {
        console.error(err);
        alert("Camera or model failed. Check console (F12).");
    }
}

async function loop() {
    webcam.update();
    await predict();
    window.requestAnimationFrame(loop);
}

async function predict() {
    const prediction = await model.predict(webcam.canvas);

    const labelContainer = document.getElementById("label-container");

    let unlockedClass = prediction.find(p => p.className === "Unlocked");
    let lockedClass = prediction.find(p => p.className === "Locked");

    // display predictions
    for (let i = 0; i < prediction.length; i++) {
        labelContainer.childNodes[i].innerHTML =
            prediction[i].className + ": " +
            prediction[i].probability.toFixed(2);
    }

    if (!unlockedClass || !lockedClass) return;

    const u = unlockedClass.probability;
    const l = lockedClass.probability;

    // 🔒 strict conditions (prevents false unlocks)
    const strongConfidence = u > 0.92;
    const clearWinner = u > l + 0.35;

    if (strongConfidence && clearWinner) {
        document.getElementById("status").innerHTML = "🔍 Scanning...";

        if (!unlocked) {
            unlocked = true;

            document.getElementById("status").innerHTML =
                "✅ Access Granted";

            setTimeout(() => {
                window.location.href = "secret.html";
            }, 1200);
        }

    } else {
        document.getElementById("status").innerHTML = "🔒 Locked";
    }
}

// expose init to HTML button
window.init = init;