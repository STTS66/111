#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
RuPL (Русский язык программирования) - Интерпретатор
Редактор прошивок нейросетей Roode
"""

import re
import json
import sys
from typing import Any, Dict, List, Optional, Union
from dataclasses import dataclass
from enum import Enum

class TokenType(Enum):
    """Типы токенов для RuPL"""
    KEYWORD = "keyword"
    IDENTIFIER = "identifier"
    NUMBER = "number"
    STRING = "string"
    OPERATOR = "operator"
    DELIMITER = "delimiter"
    COMMENT = "comment"
    NEWLINE = "newline"
    EOF = "eof"

@dataclass
class Token:
    """Токен для анализа"""
    type: TokenType
    value: str
    line: int
    column: int

class RuPLLexer:
    """Лексический анализатор для RuPL"""
    
    def __init__(self, text: str):
        self.text = text
        self.pos = 0
        self.line = 1
        self.column = 1
        
        # Ключевые слова RuPL на русском
        self.keywords = {
            'если', 'иначе', 'если_то', 'иначе_если', 'конец_если',
            'для', 'пока', 'цикл', 'конец_цикла', 'выход', 'продолжить',
            'функция', 'конец_функции', 'вернуть', 'параметры', 'параметр',
            'переменная', 'константа', 'тип', 'истина', 'ложь', 'ноль',
            'создать', 'модель', 'нейрон', 'слой', 'данные', 'обучение',
            'прошить', 'запустить', 'остановить', 'память', 'процессор'
        }
        
        # Операторы
        self.operators = {
            '+', '-', '*', '/', '//', '%', '**',
            '==', '!=', '<', '>', '<=', '>=',
            '=', '+=', '-=', '*=', '/=',
            'и', 'или', 'не'
        }
        
        # Разделители
        self.delimiters = {
            '(', ')', '[', ']', '{', '}',
            ',', ';', ':', '.'
        }

    def current_char(self) -> Optional[str]:
        """Получить текущий символ"""
        if self.pos >= len(self.text):
            return None
        return self.text[self.pos]

    def peek_char(self, offset: int = 1) -> Optional[str]:
        """Посмотреть следующий символ"""
        peek_pos = self.pos + offset
        if peek_pos >= len(self.text):
            return None
        return self.text[peek_pos]

    def advance(self):
        """Перейти к следующему символу"""
        if self.pos < len(self.text) and self.text[self.pos] == '\n':
            self.line += 1
            self.column = 1
        else:
            self.column += 1
        self.pos += 1

    def skip_whitespace(self):
        """Пропустить пробелы"""
        while self.current_char() and self.current_char().isspace() and self.current_char() != '\n':
            self.advance()

    def skip_comment(self) -> Token:
        """Пропустить комментарий"""
        start_line = self.line
        start_column = self.column
        
        # Комментарий до конца строки
        while self.current_char() and self.current_char() != '\n':
            self.advance()
            
        return Token(TokenType.COMMENT, "комментарий", start_line, start_column)

    def read_number(self) -> Token:
        """Прочитать число"""
        start_line = self.line
        start_column = self.column
        result = ""
        
        while self.current_char() and (self.current_char().isdigit() or self.current_char() == '.'):
            result += self.current_char()
            self.advance()
            
        return Token(TokenType.NUMBER, result, start_line, start_column)

    def read_string(self) -> Token:
        """Прочитать строку"""
        start_line = self.line
        start_column = self.column
        quote_char = self.current_char()
        self.advance()  # Пропустить открывающую кавычку
        result = ""
        
        while self.current_char() and self.current_char() != quote_char:
            if self.current_char() == '\\':
                self.advance()
                if self.current_char():
                    escape_char = self.current_char()
                    if escape_char == 'n':
                        result += '\n'
                    elif escape_char == 't':
                        result += '\t'
                    elif escape_char == 'r':
                        result += '\r'
                    elif escape_char == '\\':
                        result += '\\'
                    elif escape_char == '"':
                        result += '"'
                    elif escape_char == "'":
                        result += "'"
                    else:
                        result += escape_char
                    self.advance()
            else:
                result += self.current_char()
                self.advance()
                
        if self.current_char() == quote_char:
            self.advance()  # Пропустить закрывающую кавычку
            
        return Token(TokenType.STRING, result, start_line, start_column)

    def read_identifier(self) -> Token:
        """Прочитать идентификатор или ключевое слово"""
        start_line = self.line
        start_column = self.column
        result = ""
        
        while (self.current_char() and 
               (self.current_char().isalnum() or self.current_char() == '_')):
            result += self.current_char()
            self.advance()
            
        # Проверить, является ли это ключевым словом
        if result in self.keywords:
            token_type = TokenType.KEYWORD
        else:
            token_type = TokenType.IDENTIFIER
            
        return Token(token_type, result, start_line, start_column)

    def read_operator(self) -> Token:
        """Прочитать оператор"""
        start_line = self.line
        start_column = self.column
        char = self.current_char()
        
        # Двухсимвольные операторы
        two_char_ops = ['==', '!=', '<=', '>=']
        if (self.peek_char() and 
            char + self.peek_char() in two_char_ops):
            result = char + self.peek_char()
            self.advance()
            self.advance()
            return Token(TokenType.OPERATOR, result, start_line, start_column)
            
        # Односимвольные операторы
        if char in self.operators:
            self.advance()
            return Token(TokenType.OPERATOR, char, start_line, start_column)
            
        # Неизвестный оператор
        self.advance()
        return Token(TokenType.OPERATOR, char, start_line, start_column)

    def tokenize(self) -> List[Token]:
        """Токенизировать текст"""
        tokens = []
        
        while self.current_char():
            char = self.current_char()
            
            # Пропустить пробелы
            if char.isspace():
                if char == '\n':
                    tokens.append(Token(TokenType.NEWLINE, '\\n', self.line, self.column))
                    self.advance()
                else:
                    self.skip_whitespace()
                continue
                
            # Комментарии
            if char == '#':
                comment_token = self.skip_comment()
                tokens.append(comment_token)
                continue
                
            # Строки
            if char in ['"', "'"]:
                string_token = self.read_string()
                tokens.append(string_token)
                continue
                
            # Числа
            if char.isdigit():
                number_token = self.read_number()
                tokens.append(number_token)
                continue
                
            # Идентификаторы и ключевые слова
            if char.isalpha() or char == '_':
                identifier_token = self.read_identifier()
                tokens.append(identifier_token)
                continue
                
            # Операторы
            if char in self.operators or (self.peek_char() and 
                                        char + self.peek_char() in ['==', '!=', '<=', '>=']):
                operator_token = self.read_operator()
                tokens.append(operator_token)
                continue
                
            # Разделители
            if char in self.delimiters:
                tokens.append(Token(TokenType.DELIMITER, char, self.line, self.column))
                self.advance()
                continue
                
            # Неизвестный символ
            tokens.append(Token(TokenType.DELIMITER, char, self.line, self.column))
            self.advance()
            
        tokens.append(Token(TokenType.EOF, '', self.line, self.column))
        return tokens

class RuPLParser:
    """Парсер для RuPL"""
    
    def __init__(self, tokens: List[Token]):
        self.tokens = tokens
        self.pos = 0

    def current_token(self) -> Token:
        """Получить текущий токен"""
        if self.pos >= len(self.tokens):
            return self.tokens[-1]  # EOF
        return self.tokens[self.pos]

    def peek_token(self, offset: int = 1) -> Token:
        """Посмотреть следующий токен"""
        peek_pos = self.pos + offset
        if peek_pos >= len(self.tokens):
            return self.tokens[-1]  # EOF
        return self.tokens[peek_pos]

    def advance(self):
        """Перейти к следующему токену"""
        if self.pos < len(self.tokens) - 1:
            self.pos += 1

    def expect(self, token_type: TokenType, value: str = None) -> Token:
        """Ожидать определенный токен"""
        token = self.current_token()
        if token.type != token_type or (value and token.value != value):
            raise SyntaxError(f"Ожидался {token_type.value} '{value}', получен '{token.value}' на строке {token.line}")
        self.advance()
        return token

    def parse(self) -> Dict[str, Any]:
        """Парсить программу"""
        program = {
            'type': 'Program',
            'body': []
        }
        
        while self.current_token().type != TokenType.EOF:
            statement = self.parse_statement()
            if statement:
                program['body'].append(statement)
                
        return program

    def parse_statement(self) -> Optional[Dict[str, Any]]:
        """Парсить оператор"""
        token = self.current_token()
        
        # Пропустить пустые строки
        if token.type == TokenType.NEWLINE:
            self.advance()
            return None
            
        if token.type == TokenType.COMMENT:
            self.advance()
            return {
                'type': 'Comment',
                'value': token.value
            }
            
        if token.type == TokenType.KEYWORD:
            if token.value in ['если', 'если_то']:
                return self.parse_if_statement()
            elif token.value in ['для', 'пока', 'цикл']:
                return self.parse_loop_statement()
            elif token.value == 'функция':
                return self.parse_function_statement()
            elif token.value == 'переменная':
                return self.parse_variable_declaration()
            elif token.value == 'константа':
                return self.parse_constant_declaration()
            elif token.value == 'вернуть':
                return self.parse_return_statement()
            elif token.value == 'создать':
                return self.parse_create_statement()
            elif token.value in ['прошить', 'запустить', 'остановить']:
                return self.parse_action_statement()
            else:
                return self.parse_expression_statement()
                
        return self.parse_expression_statement()

    def parse_if_statement(self) -> Dict[str, Any]:
        """Парсить оператор условия"""
        start_line = self.current_token().line
        self.advance()  # пропустить 'если'
        
        condition = self.parse_expression()
        
        # Ожидать двоеточие или 'то'
        if self.current_token().value == 'то':
            self.advance()
        self.expect(TokenType.DELIMITER, ':')
        
        then_body = []
        while (self.current_token().type != TokenType.EOF and 
               self.current_token().type != TokenType.KEYWORD and
               self.current_token().value not in ['иначе', 'конец_если']):
            stmt = self.parse_statement()
            if stmt:
                then_body.append(stmt)
        
        else_body = []
        if self.current_token().value == 'иначе':
            self.advance()
            self.expect(TokenType.DELIMITER, ':')
            while (self.current_token().type != TokenType.EOF and
                   self.current_token().type != TokenType.KEYWORD and
                   self.current_token().value not in ['конец_если']):
                stmt = self.parse_statement()
                if stmt:
                    else_body.append(stmt)
        
        # Ожидать 'конец_если'
        if self.current_token().value == 'конец_если':
            self.advance()
        
        return {
            'type': 'IfStatement',
            'condition': condition,
            'then': then_body,
            'else': else_body,
            'line': start_line
        }

    def parse_loop_statement(self) -> Dict[str, Any]:
        """Парсить оператор цикла"""
        start_line = self.current_token().line
        loop_type = self.current_token().value
        self.advance()
        
        if loop_type == 'для':
            # Цикл для
            variable = self.parse_identifier()
            self.expect(TokenType.KEYWORD, 'в')
            iterable = self.parse_expression()
            self.expect(TokenType.DELIMITER, ':')
            
            body = []
            while (self.current_token().type != TokenType.EOF and
                   self.current_token().type != TokenType.KEYWORD and
                   self.current_token().value not in ['конец_цикла']):
                stmt = self.parse_statement()
                if stmt:
                    body.append(stmt)
            
            if self.current_token().value == 'конец_цикла':
                self.advance()
                
            return {
                'type': 'ForLoop',
                'variable': variable,
                'iterable': iterable,
                'body': body,
                'line': start_line
            }
            
        elif loop_type == 'пока':
            # Цикл пока
            condition = self.parse_expression()
            self.expect(TokenType.DELIMITER, ':')
            
            body = []
            while (self.current_token().type != TokenType.EOF and
                   self.current_token().type != TokenType.KEYWORD and
                   self.current_token().value not in ['конец_цикла']):
                stmt = self.parse_statement()
                if stmt:
                    body.append(stmt)
            
            if self.current_token().value == 'конец_цикла':
                self.advance()
                
            return {
                'type': 'WhileLoop',
                'condition': condition,
                'body': body,
                'line': start_line
            }

    def parse_function_statement(self) -> Dict[str, Any]:
        """Парсить функцию"""
        start_line = self.current_token().line
        self.advance()  # пропустить 'функция'
        
        name = self.parse_identifier()
        self.expect(TokenType.DELIMITER, '(')
        
        parameters = []
        if self.current_token().type != TokenType.DELIMITER:
            parameters.append(self.parse_identifier())
            while self.current_token().value == ',':
                self.advance()
                parameters.append(self.parse_identifier())
                
        self.expect(TokenType.DELIMITER, ')')
        self.expect(TokenType.DELIMITER, ':')
        
        body = []
        while (self.current_token().type != TokenType.EOF and
               self.current_token().type != TokenType.KEYWORD and
               self.current_token().value not in ['конец_функции']):
            stmt = self.parse_statement()
            if stmt:
                body.append(stmt)
        
        if self.current_token().value == 'конец_функции':
            self.advance()
            
        return {
            'type': 'FunctionDeclaration',
            'name': name,
            'parameters': parameters,
            'body': body,
            'line': start_line
        }

    def parse_variable_declaration(self) -> Dict[str, Any]:
        """Парсить объявление переменной"""
        start_line = self.current_token().line
        self.advance()  # пропустить 'переменная'
        
        name = self.parse_identifier()
        self.expect(TokenType.OPERATOR, '=')
        value = self.parse_expression()
        
        return {
            'type': 'VariableDeclaration',
            'name': name,
            'value': value,
            'line': start_line
        }

    def parse_constant_declaration(self) -> Dict[str, Any]:
        """Парсить объявление константы"""
        start_line = self.current_token().line
        self.advance()  # пропустить 'константа'
        
        name = self.parse_identifier()
        self.expect(TokenType.OPERATOR, '=')
        value = self.parse_expression()
        
        return {
            'type': 'ConstantDeclaration',
            'name': name,
            'value': value,
            'line': start_line
        }

    def parse_return_statement(self) -> Dict[str, Any]:
        """Парсить оператор возврата"""
        start_line = self.current_token().line
        self.advance()  # пропустить 'вернуть'
        
        value = self.parse_expression()
        
        return {
            'type': 'ReturnStatement',
            'value': value,
            'line': start_line
        }

    def parse_create_statement(self) -> Dict[str, Any]:
        """Парсить оператор создания"""
        start_line = self.current_token().line
        self.advance()  # пропустить 'создать'
        
        object_type = self.parse_identifier()
        name = self.parse_identifier()
        
        return {
            'type': 'CreateStatement',
            'object_type': object_type,
            'name': name,
            'line': start_line
        }

    def parse_action_statement(self) -> Dict[str, Any]:
        """Парсить оператор действия"""
        start_line = self.current_token().line
        action = self.current_token().value
        self.advance()
        
        target = None
        if self.current_token().type in [TokenType.IDENTIFIER, TokenType.KEYWORD]:
            target = self.parse_expression()
        
        return {
            'type': 'ActionStatement',
            'action': action,
            'target': target,
            'line': start_line
        }

    def parse_expression_statement(self) -> Dict[str, Any]:
        """Парсить выражение"""
        expr = self.parse_expression()
        return {
            'type': 'ExpressionStatement',
            'expression': expr
        }

    def parse_expression(self, min_precedence: int = 0) -> Dict[str, Any]:
        """Парсить выражение с учетом приоритетов операторов"""
        left = self.parse_primary()
        
        precedence = {
            'или': 1,
            'и': 2,
            '==': 3, '!=': 3,
            '<': 4, '>': 4, '<=': 4, '>=': 4,
            '+': 5, '-': 5,
            '*': 6, '/': 6, '%': 6,
            '**': 7
        }
        
        while (self.current_token().type == TokenType.OPERATOR and
               self.current_token().value in precedence and
               precedence[self.current_token().value] >= min_precedence):
            
            op = self.current_token().value
            op_precedence = precedence[op]
            self.advance()
            
            right = self.parse_expression(op_precedence + 1)
            
            left = {
                'type': 'BinaryExpression',
                'operator': op,
                'left': left,
                'right': right
            }
            
        return left

    def parse_primary(self) -> Dict[str, Any]:
        """Парсить первичное выражение"""
        token = self.current_token()
        
        if token.type == TokenType.NUMBER:
            self.advance()
            return {
                'type': 'Literal',
                'value': float(token.value) if '.' in token.value else int(token.value),
                'token_type': 'number'
            }
            
        elif token.type == TokenType.STRING:
            self.advance()
            return {
                'type': 'Literal',
                'value': token.value,
                'token_type': 'string'
            }
            
        elif token.type == TokenType.KEYWORD:
            if token.value in ['истина', 'ложь']:
                self.advance()
                return {
                    'type': 'Literal',
                    'value': token.value == 'истина',
                    'token_type': 'boolean'
                }
            elif token.value == 'ноль':
                self.advance()
                return {
                    'type': 'Literal',
                    'value': 0,
                    'token_type': 'null'
                }
                
        elif token.type == TokenType.IDENTIFIER:
            return self.parse_identifier()
            
        elif token.type == TokenType.DELIMITER and token.value == '(':
            self.advance()
            expr = self.parse_expression()
            self.expect(TokenType.DELIMITER, ')')
            return expr
            
        else:
            self.advance()
            return {
                'type': 'Literal',
                'value': None,
                'token_type': 'unknown'
            }

    def parse_identifier(self) -> Dict[str, Any]:
        """Парсить идентификатор"""
        token = self.current_token()
        if token.type != TokenType.IDENTIFIER:
            raise SyntaxError(f"Ожидался идентификатор, получен '{token.value}' на строке {token.line}")
        
        self.advance()
        return {
            'type': 'Identifier',
            'name': token.value
        }

class RuPLInterpreter:
    """Интерпретатор для RuPL"""
    
    def __init__(self):
        self.variables = {}
        self.constants = {}
        self.functions = {}
        self.output = []
        self.errors = []
        
    def interpret(self, code: str) -> Dict[str, Any]:
        """Интерпретировать код RuPL"""
        try:
            # Лексический анализ
            lexer = RuPLLexer(code)
            tokens = lexer.tokenize()
            
            # Парсинг
            parser = RuPLParser(tokens)
            ast = parser.parse()
            
            # Выполнение
            result = self.execute_ast(ast)
            
            return {
                'success': True,
                'output': self.output,
                'errors': [],
                'ast': ast,
                'result': result
            }
            
        except Exception as e:
            return {
                'success': False,
                'output': self.output,
                'errors': [str(e)],
                'ast': None,
                'result': None
            }

    def execute_ast(self, node: Dict[str, Any]) -> Any:
        """Выполнить AST"""
        node_type = node.get('type')
        
        if node_type == 'Program':
            result = None
            for statement in node.get('body', []):
                result = self.execute_ast(statement)
            return result
            
        elif node_type == 'ExpressionStatement':
            return self.execute_ast(node['expression'])
            
        elif node_type == 'VariableDeclaration':
            name = node['name']['name']
            value = self.evaluate_expression(node['value'])
            self.variables[name] = value
            return value
            
        elif node_type == 'ConstantDeclaration':
            name = node['name']['name']
            value = self.evaluate_expression(node['value'])
            self.constants[name] = value
            return value
            
        elif node_type == 'ReturnStatement':
            return self.evaluate_expression(node['value'])
            
        elif node_type == 'IfStatement':
            condition = self.evaluate_expression(node['condition'])
            if condition:
                for stmt in node['then']:
                    result = self.execute_ast(stmt)
                    if result is not None:
                        return result
            else:
                for stmt in node['else']:
                    result = self.execute_ast(stmt)
                    if result is not None:
                        return result
                        
        elif node_type == 'ForLoop':
            iterable = self.evaluate_expression(node['iterable'])
            variable_name = node['variable']['name']
            
            for item in iterable if hasattr(iterable, '__iter__') else range(int(iterable)):
                self.variables[variable_name] = item
                for stmt in node['body']:
                    result = self.execute_ast(stmt)
                    if result is not None:
                        return result
                        
        elif node_type == 'WhileLoop':
            while self.evaluate_expression(node['condition']):
                for stmt in node['body']:
                    result = self.execute_ast(stmt)
                    if result is not None:
                        return result
                        
        elif node_type == 'FunctionDeclaration':
            name = node['name']['name']
            self.functions[name] = node
            return f"Функция {name} определена"
            
        elif node_type == 'CreateStatement':
            object_type = node['object_type']['name']
            name = node['name']['name']
            
            if object_type == 'модель':
                self.variables[name] = {'type': 'нейросеть', 'состояние': 'создана'}
                self.output.append(f"Создана нейросеть: {name}")
                return f"Нейросеть {name} создана"
            elif object_type == 'нейрон':
                self.variables[name] = {'type': 'нейрон', 'состояние': 'активен'}
                return f"Нейрон {name} создан"
            else:
                self.variables[name] = {'type': object_type, 'состояние': 'создан'}
                return f"Объект {name} типа {object_type} создан"
                
        elif node_type == 'ActionStatement':
            action = node['action']
            target = node['target']
            
            if action == 'прошить':
                if target:
                    target_name = target['name']
                    self.output.append(f"Прошивка нейросети {target_name}...")
                    return f"Прошивка {target_name} начата"
                else:
                    self.output.append("Прошивка нейросети...")
                    return "Прошивка начата"
                    
            elif action == 'запустить':
                if target:
                    target_name = target['name']
                    self.output.append(f"Запуск нейросети {target_name}...")
                    return f"Нейросеть {target_name} запущена"
                else:
                    self.output.append("Запуск нейросети...")
                    return "Нейросеть запущена"
                    
            elif action == 'остановить':
                if target:
                    target_name = target['name']
                    self.output.append(f"Остановка нейросети {target_name}...")
                    return f"Нейросеть {target_name} остановлена"
                else:
                    self.output.append("Остановка нейросети...")
                    return "Нейросеть остановлена"
            
        return None

    def evaluate_expression(self, node: Dict[str, Any]) -> Any:
        """Вычислить выражение"""
        node_type = node.get('type')
        
        if node_type == 'Literal':
            return node['value']
            
        elif node_type == 'Identifier':
            name = node['name']
            if name in self.variables:
                return self.variables[name]
            elif name in self.constants:
                return self.constants[name]
            else:
                return None
                
        elif node_type == 'BinaryExpression':
            left = self.evaluate_expression(node['left'])
            right = self.evaluate_expression(node['right'])
            operator = node['operator']
            
            try:
                if operator == '+':
                    return left + right
                elif operator == '-':
                    return left - right
                elif operator == '*':
                    return left * right
                elif operator == '/':
                    return left / right
                elif operator == '%':
                    return left % right
                elif operator == '**':
                    return left ** right
                elif operator == '==':
                    return left == right
                elif operator == '!=':
                    return left != right
                elif operator == '<':
                    return left < right
                elif operator == '>':
                    return left > right
                elif operator == '<=':
                    return left <= right
                elif operator == '>=':
                    return left >= right
                elif operator == 'и':
                    return bool(left) and bool(right)
                elif operator == 'или':
                    return bool(left) or bool(right)
                else:
                    return None
            except:
                return None
                
        return None

def validate_rupl_code(code: str) -> Dict[str, Any]:
    """Проверить код RuPL на ошибки"""
    try:
        lexer = RuPLLexer(code)
        tokens = lexer.tokenize()
        
        parser = RuPLParser(tokens)
        ast = parser.parse()
        
        return {
            'valid': True,
            'errors': [],
            'warnings': [],
            'ast': ast
        }
        
    except Exception as e:
        return {
            'valid': False,
            'errors': [str(e)],
            'warnings': [],
            'ast': None
        }

def simulate_rupl_execution(code: str) -> Dict[str, Any]:
    """Симулировать выполнение кода RuPL"""
    interpreter = RuPLInterpreter()
    return interpreter.interpret(code)

if __name__ == "__main__":
    # Тестирование интерпретатора
    test_code = """
    # Пример программы на RuPL
    переменная скорость = 100
    переменная точность = 0.95
    
    если скорость > 50 то:
        создать модель быстрая_модель
        прошить быстрая_модель
    иначе:
        создать модель точная_модель
        прошить точная_модель
    конец_если
    
    для i в 10:
        запустить быстрая_модель
    конец_цикла
    """
    
    print("Тестирование интерпретатора RuPL:")
    print("=" * 50)
    
    result = simulate_rupl_execution(test_code)
    
    if result['success']:
        print("Выполнение успешно!")
        print("Вывод:")
        for line in result['output']:
            print(f"  {line}")
    else:
        print("Ошибки:")
        for error in result['errors']:
            print(f"  {error}")
    
    print("\nAST:")
    print(json.dumps(result['ast'], indent=2, ensure_ascii=False))