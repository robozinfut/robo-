# Protocolo (Texto + "\n")

# App → Robô
MOVE:FWD:<0-100>
MOVE:BACK:<0-100>
TURN:left:<0-100>
TURN:right:<0-100>
STOP
SOUND:1
STATUS?

# Robô → App (opcional)
OK
ERR:<motivo>
STATUS:BATT:<volts>
