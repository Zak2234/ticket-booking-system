module.exports = function startServer(app) {
  const PORT = process.env.PORT || 5000;

  const server = app.listen(PORT, () => {
    console.log('Server started on port', PORT);
  }).on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      const { exec } = require('child_process');
      exec(`netstat -ano | findstr :${PORT}`, (error, stdout) => {
        if (stdout) {
          const lines = stdout.trim().split('\n');
          if (lines.length > 0) {
            const parts = lines[0].trim().split(/\s+/);
            const pid = parts[parts.length - 1];
            if (pid && !isNaN(pid)) {
              exec(`taskkill /F /PID ${pid}`, () => {
                setTimeout(() => {
                  app.listen(PORT, () => {
                    console.log('Server started on port', PORT);
                  });
                }, 1000);
              });
            }
          }
        }
      });
    }
  });

  return server;
};
