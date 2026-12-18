# Serves the Clueso prototype locally with "Cache-Control: no-cache", so the
# browser re-checks every file on load and edits show up on a normal reload.
# Usage: ruby .claude/serve-prototype.rb clueso-onboarding [port]
require 'webrick'

root = File.expand_path(ARGV[0] || '.')
port = (ARGV[1] || 4173).to_i

server = WEBrick::HTTPServer.new(
  Port: port,
  BindAddress: '127.0.0.1',
  DocumentRoot: root,
  RequestCallback: ->(_req, res) { res['Cache-Control'] = 'no-cache' }
)
%w[INT TERM].each { |sig| trap(sig) { server.shutdown } }
server.start
