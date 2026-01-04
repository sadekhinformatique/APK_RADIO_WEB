const axios = require('axios');

/**
 * Checks the status of the radio stream.
 * @param {string} url - The URL of the radio stream.
 * @returns {Promise<boolean>} - Returns true if stream is active, false otherwise.
 */
async function checkStreamStatus(url) {
    if (!url) return false;
    try {
        const response = await axios.get(url, {
            timeout: 5000, // 5 seconds timeout
            validateStatus: function (status) {
                return status >= 200 && status < 300; // Resolve only if status is 2xx
            }
        });
        return true;
    } catch (error) {
        // console.error(`Stream check failed for ${url}: ${error.message}`);
        return false;
    }
}

module.exports = checkStreamStatus;
