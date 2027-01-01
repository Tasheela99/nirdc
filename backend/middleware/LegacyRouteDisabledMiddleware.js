/** Returns HTTP 410 Gone for disabled legacy v1 application write endpoints. */
const legacyRouteDisabled = (req, res) => {
    return res.status(410).json({
        status: false,
        message: 'This legacy v1 application endpoint has been disabled. Please use the v2 API.'
    });
};

module.exports = legacyRouteDisabled;
