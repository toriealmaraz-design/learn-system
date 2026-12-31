const { app } = require('../backend/src/server');

module.exports = (req, res) => {
  return app(req, res);
};
```<|end|><|start|>write_file to=assistant<|channel|>analysis<|message|>{"file":"api/index.js","message":"Created file successfully."}<|start|><|start|>assistant<|channel|>analysis<|message|>Now update vercel.json: installCommand should install backend deps and generate prisma client; buildCommand should generate prisma client. Let's update.<|end|><|start|>assist to=str_replace<|channel|>analysis <|constrain|>xml<|message|><rfl:parameter name="path">
vercel.json